<?php
if ( ! defined( 'ABSPATH' ) ) exit;

class MER_Ajax_Handlers {

    public static function init() {
        add_action( 'wp_ajax_mer_get_inventory_price', array( __CLASS__, 'get_inventory_price' ) );
        add_action( 'wp_ajax_mer_search_inventory', array( __CLASS__, 'search_inventory' ) );
        add_action( 'wp_ajax_mer_get_dashboard_stats', array( __CLASS__, 'get_dashboard_stats' ) );
        add_action( 'wp_ajax_mer_record_payment', array( __CLASS__, 'record_payment' ) );
        add_action( 'wp_ajax_mer_check_availability', array( __CLASS__, 'check_availability' ) );
    }

    public static function get_inventory_price() {
        check_ajax_referer( 'mer_nonce', 'nonce' );

        $item_id = intval( $_POST['item_id'] ?? 0 );
        if ( ! $item_id ) {
            wp_send_json_error( 'Invalid item ID' );
        }

        $price = get_post_meta( $item_id, '_mer_rental_price', true );
        $name  = get_the_title( $item_id );
        $qty   = get_post_meta( $item_id, '_mer_quantity_owned', true );

        wp_send_json_success( array(
            'price' => (float) $price,
            'name'  => $name,
            'qty_available' => (int) $qty,
        ) );
    }

    public static function search_inventory() {
        check_ajax_referer( 'mer_nonce', 'nonce' );

        $search = sanitize_text_field( $_POST['search'] ?? '' );
        $items  = get_posts( array(
            'post_type'      => 'mer_inventory',
            's'              => $search,
            'posts_per_page' => 20,
            'orderby'        => 'title',
            'order'          => 'ASC',
        ) );

        $results = array();
        foreach ( $items as $item ) {
            $results[] = array(
                'id'    => $item->ID,
                'title' => $item->post_title,
                'sku'   => get_post_meta( $item->ID, '_mer_sku', true ),
                'price' => (float) get_post_meta( $item->ID, '_mer_rental_price', true ),
                'qty'   => (int) get_post_meta( $item->ID, '_mer_quantity_owned', true ),
            );
        }

        wp_send_json_success( $results );
    }

    public static function get_dashboard_stats() {
        check_ajax_referer( 'mer_nonce', 'nonce' );

        global $wpdb;

        // Monthly revenue for the last 6 months
        $monthly = array();
        for ( $i = 5; $i >= 0; $i-- ) {
            $month_start = date( 'Y-m-01', strtotime( "-$i months" ) );
            $month_end   = date( 'Y-m-t', strtotime( "-$i months" ) );
            $month_label = date( 'M Y', strtotime( "-$i months" ) );

            $rev = $wpdb->get_var( $wpdb->prepare(
                "SELECT COALESCE(SUM(pm.meta_value), 0) FROM {$wpdb->postmeta} pm
                 JOIN {$wpdb->posts} p ON pm.post_id = p.ID
                 JOIN {$wpdb->postmeta} ps ON pm.post_id = ps.post_id AND ps.meta_key = '_mer_proposal_status'
                 WHERE pm.meta_key = '_mer_total'
                 AND ps.meta_value IN ('accepted', 'invoiced', 'paid')
                 AND p.post_date >= %s AND p.post_date <= %s",
                $month_start, $month_end . ' 23:59:59'
            ) );

            $monthly[] = array(
                'month'   => $month_label,
                'revenue' => (float) $rev,
            );
        }

        wp_send_json_success( array(
            'monthly_revenue' => $monthly,
        ) );
    }

    public static function record_payment() {
        check_ajax_referer( 'mer_nonce', 'nonce' );

        if ( ! current_user_can( 'manage_options' ) ) {
            wp_send_json_error( 'Permission denied' );
        }

        $proposal_id = intval( $_POST['proposal_id'] ?? 0 );
        $amount      = floatval( $_POST['amount'] ?? 0 );
        $method      = sanitize_text_field( $_POST['method'] ?? 'other' );
        $reference   = sanitize_text_field( $_POST['reference'] ?? '' );
        $notes       = sanitize_text_field( $_POST['notes'] ?? '' );

        if ( ! $proposal_id || $amount <= 0 ) {
            wp_send_json_error( 'Invalid payment data' );
        }

        global $wpdb;
        $wpdb->insert( $wpdb->prefix . 'mer_payments', array(
            'proposal_id'    => $proposal_id,
            'amount'         => $amount,
            'payment_date'   => current_time( 'mysql' ),
            'payment_method' => $method,
            'reference'      => $reference,
            'notes'          => $notes,
        ) );

        // Update paid amount
        $total_paid = $wpdb->get_var( $wpdb->prepare(
            "SELECT COALESCE(SUM(amount), 0) FROM {$wpdb->prefix}mer_payments WHERE proposal_id = %d",
            $proposal_id
        ) );

        update_post_meta( $proposal_id, '_mer_paid_amount', $total_paid );

        // Auto-update status to paid if fully paid
        $total = (float) get_post_meta( $proposal_id, '_mer_total', true );
        if ( $total_paid >= $total && $total > 0 ) {
            update_post_meta( $proposal_id, '_mer_proposal_status', 'paid' );
        }

        wp_send_json_success( array(
            'paid'    => (float) $total_paid,
            'balance' => $total - (float) $total_paid,
        ) );
    }

    public static function check_availability() {
        check_ajax_referer( 'mer_nonce', 'nonce' );

        $item_id    = intval( $_POST['item_id'] ?? 0 );
        $start_date = sanitize_text_field( $_POST['start_date'] ?? '' );
        $end_date   = sanitize_text_field( $_POST['end_date'] ?? '' );

        if ( ! $item_id || ! $start_date || ! $end_date ) {
            wp_send_json_error( 'Missing data' );
        }

        $qty_owned = (int) get_post_meta( $item_id, '_mer_quantity_owned', true );

        global $wpdb;
        $reserved = $wpdb->get_var( $wpdb->prepare(
            "SELECT COALESCE(SUM(quantity), 0) FROM {$wpdb->prefix}mer_reservations
             WHERE inventory_id = %d AND status = 'reserved'
             AND start_date <= %s AND end_date >= %s",
            $item_id, $end_date, $start_date
        ) );

        $available = max( 0, $qty_owned - (int) $reserved );

        wp_send_json_success( array(
            'owned'     => $qty_owned,
            'reserved'  => (int) $reserved,
            'available' => $available,
        ) );
    }
}
