<?php
/**
 * Plugin Name: Munro Event Rental Manager
 * Plugin URI: https://github.com/mixalotmunro/munro-product-sync-pro
 * Description: Complete event rental management platform — inventory, events, clients, proposals, and logistics.
 * Version: 1.0.0
 * Author: Munro
 * License: GPL v2 or later
 * Text Domain: munro-event-rental
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

define( 'MER_VERSION', '1.0.0' );
define( 'MER_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'MER_PLUGIN_URL', plugin_dir_url( __FILE__ ) );

// Include files
require_once MER_PLUGIN_DIR . 'includes/class-post-types.php';
require_once MER_PLUGIN_DIR . 'includes/class-meta-boxes.php';
require_once MER_PLUGIN_DIR . 'includes/class-dashboard.php';
require_once MER_PLUGIN_DIR . 'includes/class-proposals.php';
require_once MER_PLUGIN_DIR . 'includes/class-ajax-handlers.php';

class Munro_Event_Rental {

    private static $instance = null;

    public static function instance() {
        if ( null === self::$instance ) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function __construct() {
        add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_admin_assets' ) );
        add_action( 'admin_menu', array( $this, 'add_admin_menu' ) );
        add_filter( 'admin_body_class', array( $this, 'admin_body_class' ) );

        // Initialize components
        MER_Post_Types::init();
        MER_Meta_Boxes::init();
        MER_Dashboard::init();
        MER_Proposals::init();
        MER_Ajax_Handlers::init();
    }

    public function enqueue_admin_assets( $hook ) {
        $screen = get_current_screen();
        $mer_screens = array(
            'toplevel_page_mer-dashboard',
            'mer_inventory',
            'mer_event',
            'mer_client',
            'mer_proposal',
            'event-rental_page_mer-reports',
            'event-rental_page_mer-settings',
        );

        $is_mer_screen = false;
        if ( $screen ) {
            foreach ( $mer_screens as $s ) {
                if ( strpos( $screen->id, $s ) !== false || $screen->post_type === $s ) {
                    $is_mer_screen = true;
                    break;
                }
            }
            if ( in_array( $screen->post_type, array( 'mer_inventory', 'mer_event', 'mer_client', 'mer_proposal' ) ) ) {
                $is_mer_screen = true;
            }
        }

        if ( $is_mer_screen || strpos( $hook, 'mer-' ) !== false ) {
            wp_enqueue_style( 'mer-admin', MER_PLUGIN_URL . 'assets/css/admin.css', array(), MER_VERSION );
            wp_enqueue_script( 'mer-admin', MER_PLUGIN_URL . 'assets/js/admin.js', array( 'jquery' ), MER_VERSION, true );
            wp_localize_script( 'mer-admin', 'merAdmin', array(
                'ajaxUrl' => admin_url( 'admin-ajax.php' ),
                'nonce'   => wp_create_nonce( 'mer_nonce' ),
            ) );

            // Enqueue date picker
            wp_enqueue_script( 'jquery-ui-datepicker' );
            wp_enqueue_style( 'jquery-ui-css', 'https://code.jquery.com/ui/1.13.2/themes/base/jquery-ui.css' );
        }
    }

    public function add_admin_menu() {
        add_menu_page(
            __( 'Event Rental', 'munro-event-rental' ),
            __( 'Event Rental', 'munro-event-rental' ),
            'manage_options',
            'mer-dashboard',
            array( 'MER_Dashboard', 'render_page' ),
            'dashicons-calendar-alt',
            3
        );

        add_submenu_page(
            'mer-dashboard',
            __( 'Dashboard', 'munro-event-rental' ),
            __( 'Dashboard', 'munro-event-rental' ),
            'manage_options',
            'mer-dashboard',
            array( 'MER_Dashboard', 'render_page' )
        );

        add_submenu_page(
            'mer-dashboard',
            __( 'Reports', 'munro-event-rental' ),
            __( 'Reports', 'munro-event-rental' ),
            'manage_options',
            'mer-reports',
            array( $this, 'render_reports_page' )
        );

        add_submenu_page(
            'mer-dashboard',
            __( 'Settings', 'munro-event-rental' ),
            __( 'Settings', 'munro-event-rental' ),
            'manage_options',
            'mer-settings',
            array( $this, 'render_settings_page' )
        );
    }

    public function admin_body_class( $classes ) {
        $screen = get_current_screen();
        if ( $screen && ( strpos( $screen->id, 'mer' ) !== false ||
             in_array( $screen->post_type, array( 'mer_inventory', 'mer_event', 'mer_client', 'mer_proposal' ) ) ) ) {
            $classes .= ' mer-admin-page';
        }
        return $classes;
    }

    public function render_reports_page() {
        include MER_PLUGIN_DIR . 'templates/reports.php';
    }

    public function render_settings_page() {
        include MER_PLUGIN_DIR . 'templates/settings.php';
    }
}

// Activation hook — create custom tables
register_activation_hook( __FILE__, 'mer_activate' );
function mer_activate() {
    // Register post types so rewrite rules are flushed
    MER_Post_Types::register_post_types();
    flush_rewrite_rules();

    // Create custom tables for line items and availability
    global $wpdb;
    $charset_collate = $wpdb->get_charset_collate();

    $sql = array();

    // Proposal line items
    $table_name = $wpdb->prefix . 'mer_proposal_items';
    $sql[] = "CREATE TABLE $table_name (
        id bigint(20) NOT NULL AUTO_INCREMENT,
        proposal_id bigint(20) NOT NULL,
        inventory_id bigint(20) NOT NULL,
        quantity int(11) NOT NULL DEFAULT 1,
        unit_price decimal(10,2) NOT NULL DEFAULT 0,
        discount decimal(5,2) NOT NULL DEFAULT 0,
        notes text,
        sort_order int(11) NOT NULL DEFAULT 0,
        PRIMARY KEY (id),
        KEY proposal_id (proposal_id),
        KEY inventory_id (inventory_id)
    ) $charset_collate;";

    // Availability / reservations
    $table_name = $wpdb->prefix . 'mer_reservations';
    $sql[] = "CREATE TABLE $table_name (
        id bigint(20) NOT NULL AUTO_INCREMENT,
        inventory_id bigint(20) NOT NULL,
        event_id bigint(20) NOT NULL,
        proposal_id bigint(20) DEFAULT NULL,
        quantity int(11) NOT NULL DEFAULT 1,
        start_date date NOT NULL,
        end_date date NOT NULL,
        status varchar(20) NOT NULL DEFAULT 'reserved',
        PRIMARY KEY (id),
        KEY inventory_id (inventory_id),
        KEY event_id (event_id),
        KEY date_range (start_date, end_date)
    ) $charset_collate;";

    // Payments
    $table_name = $wpdb->prefix . 'mer_payments';
    $sql[] = "CREATE TABLE $table_name (
        id bigint(20) NOT NULL AUTO_INCREMENT,
        proposal_id bigint(20) NOT NULL,
        amount decimal(10,2) NOT NULL,
        payment_date datetime NOT NULL,
        payment_method varchar(50) NOT NULL DEFAULT 'other',
        reference varchar(100) DEFAULT NULL,
        notes text,
        PRIMARY KEY (id),
        KEY proposal_id (proposal_id)
    ) $charset_collate;";

    require_once ABSPATH . 'wp-admin/includes/upgrade.php';
    foreach ( $sql as $query ) {
        dbDelta( $query );
    }

    update_option( 'mer_version', MER_VERSION );
}

// Deactivation hook
register_deactivation_hook( __FILE__, 'mer_deactivate' );
function mer_deactivate() {
    flush_rewrite_rules();
}

// Initialize
add_action( 'plugins_loaded', array( 'Munro_Event_Rental', 'instance' ) );
