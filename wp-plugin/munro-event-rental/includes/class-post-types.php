<?php
if ( ! defined( 'ABSPATH' ) ) exit;

class MER_Post_Types {

    public static function init() {
        add_action( 'init', array( __CLASS__, 'register_post_types' ) );
        add_action( 'init', array( __CLASS__, 'register_taxonomies' ) );
        add_filter( 'manage_mer_inventory_posts_columns', array( __CLASS__, 'inventory_columns' ) );
        add_action( 'manage_mer_inventory_posts_custom_column', array( __CLASS__, 'inventory_column_data' ), 10, 2 );
        add_filter( 'manage_mer_event_posts_columns', array( __CLASS__, 'event_columns' ) );
        add_action( 'manage_mer_event_posts_custom_column', array( __CLASS__, 'event_column_data' ), 10, 2 );
        add_filter( 'manage_mer_client_posts_columns', array( __CLASS__, 'client_columns' ) );
        add_action( 'manage_mer_client_posts_custom_column', array( __CLASS__, 'client_column_data' ), 10, 2 );
        add_filter( 'manage_mer_proposal_posts_columns', array( __CLASS__, 'proposal_columns' ) );
        add_action( 'manage_mer_proposal_posts_custom_column', array( __CLASS__, 'proposal_column_data' ), 10, 2 );
    }

    public static function register_post_types() {

        // Inventory Items
        register_post_type( 'mer_inventory', array(
            'labels' => array(
                'name'               => __( 'Inventory', 'munro-event-rental' ),
                'singular_name'      => __( 'Inventory Item', 'munro-event-rental' ),
                'add_new'            => __( 'Add New Item', 'munro-event-rental' ),
                'add_new_item'       => __( 'Add New Inventory Item', 'munro-event-rental' ),
                'edit_item'          => __( 'Edit Inventory Item', 'munro-event-rental' ),
                'view_item'          => __( 'View Inventory Item', 'munro-event-rental' ),
                'search_items'       => __( 'Search Inventory', 'munro-event-rental' ),
                'not_found'          => __( 'No inventory items found', 'munro-event-rental' ),
                'not_found_in_trash' => __( 'No inventory items found in trash', 'munro-event-rental' ),
                'all_items'          => __( 'Inventory', 'munro-event-rental' ),
            ),
            'public'             => false,
            'show_ui'            => true,
            'show_in_menu'       => 'mer-dashboard',
            'supports'           => array( 'title', 'thumbnail', 'excerpt' ),
            'has_archive'        => false,
            'rewrite'            => false,
            'menu_icon'          => 'dashicons-archive',
            'capability_type'    => 'post',
        ) );

        // Events / Projects
        register_post_type( 'mer_event', array(
            'labels' => array(
                'name'               => __( 'Events', 'munro-event-rental' ),
                'singular_name'      => __( 'Event', 'munro-event-rental' ),
                'add_new'            => __( 'Add New Event', 'munro-event-rental' ),
                'add_new_item'       => __( 'Add New Event', 'munro-event-rental' ),
                'edit_item'          => __( 'Edit Event', 'munro-event-rental' ),
                'view_item'          => __( 'View Event', 'munro-event-rental' ),
                'search_items'       => __( 'Search Events', 'munro-event-rental' ),
                'not_found'          => __( 'No events found', 'munro-event-rental' ),
                'all_items'          => __( 'Events', 'munro-event-rental' ),
            ),
            'public'             => false,
            'show_ui'            => true,
            'show_in_menu'       => 'mer-dashboard',
            'supports'           => array( 'title', 'editor', 'thumbnail' ),
            'has_archive'        => false,
            'rewrite'            => false,
            'menu_icon'          => 'dashicons-calendar',
            'capability_type'    => 'post',
        ) );

        // Clients
        register_post_type( 'mer_client', array(
            'labels' => array(
                'name'               => __( 'Clients', 'munro-event-rental' ),
                'singular_name'      => __( 'Client', 'munro-event-rental' ),
                'add_new'            => __( 'Add New Client', 'munro-event-rental' ),
                'add_new_item'       => __( 'Add New Client', 'munro-event-rental' ),
                'edit_item'          => __( 'Edit Client', 'munro-event-rental' ),
                'view_item'          => __( 'View Client', 'munro-event-rental' ),
                'search_items'       => __( 'Search Clients', 'munro-event-rental' ),
                'not_found'          => __( 'No clients found', 'munro-event-rental' ),
                'all_items'          => __( 'Clients', 'munro-event-rental' ),
            ),
            'public'             => false,
            'show_ui'            => true,
            'show_in_menu'       => 'mer-dashboard',
            'supports'           => array( 'title', 'thumbnail' ),
            'has_archive'        => false,
            'rewrite'            => false,
            'menu_icon'          => 'dashicons-groups',
            'capability_type'    => 'post',
        ) );

        // Proposals / Quotes
        register_post_type( 'mer_proposal', array(
            'labels' => array(
                'name'               => __( 'Proposals', 'munro-event-rental' ),
                'singular_name'      => __( 'Proposal', 'munro-event-rental' ),
                'add_new'            => __( 'Add New Proposal', 'munro-event-rental' ),
                'add_new_item'       => __( 'Add New Proposal', 'munro-event-rental' ),
                'edit_item'          => __( 'Edit Proposal', 'munro-event-rental' ),
                'view_item'          => __( 'View Proposal', 'munro-event-rental' ),
                'search_items'       => __( 'Search Proposals', 'munro-event-rental' ),
                'not_found'          => __( 'No proposals found', 'munro-event-rental' ),
                'all_items'          => __( 'Proposals', 'munro-event-rental' ),
            ),
            'public'             => false,
            'show_ui'            => true,
            'show_in_menu'       => 'mer-dashboard',
            'supports'           => array( 'title' ),
            'has_archive'        => false,
            'rewrite'            => false,
            'menu_icon'          => 'dashicons-media-document',
            'capability_type'    => 'post',
        ) );
    }

    public static function register_taxonomies() {
        // Inventory Categories
        register_taxonomy( 'mer_inventory_cat', 'mer_inventory', array(
            'labels' => array(
                'name'          => __( 'Categories', 'munro-event-rental' ),
                'singular_name' => __( 'Category', 'munro-event-rental' ),
                'add_new_item'  => __( 'Add New Category', 'munro-event-rental' ),
            ),
            'hierarchical' => true,
            'show_ui'      => true,
            'show_in_menu' => true,
            'rewrite'      => false,
        ) );

        // Event Types
        register_taxonomy( 'mer_event_type', 'mer_event', array(
            'labels' => array(
                'name'          => __( 'Event Types', 'munro-event-rental' ),
                'singular_name' => __( 'Event Type', 'munro-event-rental' ),
                'add_new_item'  => __( 'Add New Event Type', 'munro-event-rental' ),
            ),
            'hierarchical' => true,
            'show_ui'      => true,
            'show_in_menu' => true,
            'rewrite'      => false,
        ) );
    }

    // ── Inventory columns ──────────────────────────────────────
    public static function inventory_columns( $columns ) {
        $new = array();
        $new['cb']           = $columns['cb'];
        $new['title']        = __( 'Item Name', 'munro-event-rental' );
        $new['mer_sku']      = __( 'SKU', 'munro-event-rental' );
        $new['mer_category'] = __( 'Category', 'munro-event-rental' );
        $new['mer_price']    = __( 'Rental Price', 'munro-event-rental' );
        $new['mer_qty']      = __( 'Qty Owned', 'munro-event-rental' );
        $new['mer_status']   = __( 'Status', 'munro-event-rental' );
        $new['date']         = $columns['date'];
        return $new;
    }

    public static function inventory_column_data( $column, $post_id ) {
        switch ( $column ) {
            case 'mer_sku':
                echo esc_html( get_post_meta( $post_id, '_mer_sku', true ) ?: '—' );
                break;
            case 'mer_category':
                $terms = get_the_terms( $post_id, 'mer_inventory_cat' );
                echo $terms ? esc_html( implode( ', ', wp_list_pluck( $terms, 'name' ) ) ) : '—';
                break;
            case 'mer_price':
                $price = get_post_meta( $post_id, '_mer_rental_price', true );
                echo $price ? '$' . number_format( (float) $price, 2 ) : '—';
                break;
            case 'mer_qty':
                echo esc_html( get_post_meta( $post_id, '_mer_quantity_owned', true ) ?: '0' );
                break;
            case 'mer_status':
                $status = get_post_meta( $post_id, '_mer_item_status', true ) ?: 'available';
                $labels = array( 'available' => 'Available', 'reserved' => 'Reserved', 'maintenance' => 'Maintenance', 'retired' => 'Retired' );
                $colors = array( 'available' => '#22c55e', 'reserved' => '#f59e0b', 'maintenance' => '#ef4444', 'retired' => '#6b7280' );
                $color = $colors[ $status ] ?? '#6b7280';
                printf( '<span style="color:%s;font-weight:600;">%s</span>', esc_attr( $color ), esc_html( $labels[ $status ] ?? ucfirst( $status ) ) );
                break;
        }
    }

    // ── Event columns ──────────────────────────────────────────
    public static function event_columns( $columns ) {
        $new = array();
        $new['cb']             = $columns['cb'];
        $new['title']          = __( 'Event Name', 'munro-event-rental' );
        $new['mer_client']     = __( 'Client', 'munro-event-rental' );
        $new['mer_event_date'] = __( 'Event Date', 'munro-event-rental' );
        $new['mer_venue']      = __( 'Venue', 'munro-event-rental' );
        $new['mer_evt_status'] = __( 'Status', 'munro-event-rental' );
        $new['date']           = $columns['date'];
        return $new;
    }

    public static function event_column_data( $column, $post_id ) {
        switch ( $column ) {
            case 'mer_client':
                $client_id = get_post_meta( $post_id, '_mer_client_id', true );
                echo $client_id ? esc_html( get_the_title( $client_id ) ) : '—';
                break;
            case 'mer_event_date':
                $start = get_post_meta( $post_id, '_mer_event_start', true );
                $end   = get_post_meta( $post_id, '_mer_event_end', true );
                if ( $start ) {
                    echo esc_html( date( 'M j, Y', strtotime( $start ) ) );
                    if ( $end && $end !== $start ) {
                        echo ' — ' . esc_html( date( 'M j, Y', strtotime( $end ) ) );
                    }
                } else {
                    echo '—';
                }
                break;
            case 'mer_venue':
                echo esc_html( get_post_meta( $post_id, '_mer_venue', true ) ?: '—' );
                break;
            case 'mer_evt_status':
                $status = get_post_meta( $post_id, '_mer_event_status', true ) ?: 'inquiry';
                $labels = array( 'inquiry' => 'Inquiry', 'confirmed' => 'Confirmed', 'in_progress' => 'In Progress', 'completed' => 'Completed', 'cancelled' => 'Cancelled' );
                $colors = array( 'inquiry' => '#3b82f6', 'confirmed' => '#22c55e', 'in_progress' => '#f59e0b', 'completed' => '#6b7280', 'cancelled' => '#ef4444' );
                $color = $colors[ $status ] ?? '#6b7280';
                printf( '<span style="color:%s;font-weight:600;">%s</span>', esc_attr( $color ), esc_html( $labels[ $status ] ?? ucfirst( $status ) ) );
                break;
        }
    }

    // ── Client columns ─────────────────────────────────────────
    public static function client_columns( $columns ) {
        $new = array();
        $new['cb']          = $columns['cb'];
        $new['title']       = __( 'Client Name', 'munro-event-rental' );
        $new['mer_company'] = __( 'Company', 'munro-event-rental' );
        $new['mer_email']   = __( 'Email', 'munro-event-rental' );
        $new['mer_phone']   = __( 'Phone', 'munro-event-rental' );
        $new['mer_events']  = __( 'Events', 'munro-event-rental' );
        $new['date']        = $columns['date'];
        return $new;
    }

    public static function client_column_data( $column, $post_id ) {
        switch ( $column ) {
            case 'mer_company':
                echo esc_html( get_post_meta( $post_id, '_mer_company', true ) ?: '—' );
                break;
            case 'mer_email':
                $email = get_post_meta( $post_id, '_mer_email', true );
                echo $email ? '<a href="mailto:' . esc_attr( $email ) . '">' . esc_html( $email ) . '</a>' : '—';
                break;
            case 'mer_phone':
                echo esc_html( get_post_meta( $post_id, '_mer_phone', true ) ?: '—' );
                break;
            case 'mer_events':
                $count = count( get_posts( array(
                    'post_type'  => 'mer_event',
                    'meta_key'   => '_mer_client_id',
                    'meta_value' => $post_id,
                    'fields'     => 'ids',
                    'posts_per_page' => -1,
                ) ) );
                echo intval( $count );
                break;
        }
    }

    // ── Proposal columns ───────────────────────────────────────
    public static function proposal_columns( $columns ) {
        $new = array();
        $new['cb']              = $columns['cb'];
        $new['title']           = __( 'Proposal #', 'munro-event-rental' );
        $new['mer_prop_client'] = __( 'Client', 'munro-event-rental' );
        $new['mer_prop_event']  = __( 'Event', 'munro-event-rental' );
        $new['mer_prop_total']  = __( 'Total', 'munro-event-rental' );
        $new['mer_prop_status'] = __( 'Status', 'munro-event-rental' );
        $new['date']            = $columns['date'];
        return $new;
    }

    public static function proposal_column_data( $column, $post_id ) {
        switch ( $column ) {
            case 'mer_prop_client':
                $client_id = get_post_meta( $post_id, '_mer_client_id', true );
                echo $client_id ? esc_html( get_the_title( $client_id ) ) : '—';
                break;
            case 'mer_prop_event':
                $event_id = get_post_meta( $post_id, '_mer_event_id', true );
                echo $event_id ? esc_html( get_the_title( $event_id ) ) : '—';
                break;
            case 'mer_prop_total':
                $total = get_post_meta( $post_id, '_mer_total', true );
                echo $total ? '$' . number_format( (float) $total, 2 ) : '$0.00';
                break;
            case 'mer_prop_status':
                $status = get_post_meta( $post_id, '_mer_proposal_status', true ) ?: 'draft';
                $labels = array( 'draft' => 'Draft', 'sent' => 'Sent', 'accepted' => 'Accepted', 'declined' => 'Declined', 'invoiced' => 'Invoiced', 'paid' => 'Paid' );
                $colors = array( 'draft' => '#6b7280', 'sent' => '#3b82f6', 'accepted' => '#22c55e', 'declined' => '#ef4444', 'invoiced' => '#f59e0b', 'paid' => '#10b981' );
                $color = $colors[ $status ] ?? '#6b7280';
                printf( '<span style="color:%s;font-weight:600;">%s</span>', esc_attr( $color ), esc_html( $labels[ $status ] ?? ucfirst( $status ) ) );
                break;
        }
    }
}
