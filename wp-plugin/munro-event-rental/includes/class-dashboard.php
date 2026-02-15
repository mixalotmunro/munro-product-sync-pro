<?php
if ( ! defined( 'ABSPATH' ) ) exit;

class MER_Dashboard {

    public static function init() {
        // Dashboard is loaded via the admin menu callback
    }

    public static function render_page() {
        // Gather stats
        $inventory_count = wp_count_posts( 'mer_inventory' )->publish;
        $events_count    = wp_count_posts( 'mer_event' )->publish;
        $clients_count   = wp_count_posts( 'mer_client' )->publish;
        $proposals_count = wp_count_posts( 'mer_proposal' )->publish;

        // Upcoming events (next 30 days)
        $upcoming = get_posts( array(
            'post_type'      => 'mer_event',
            'posts_per_page' => 5,
            'meta_key'       => '_mer_event_start',
            'orderby'        => 'meta_value',
            'order'          => 'ASC',
            'meta_query'     => array(
                array(
                    'key'     => '_mer_event_start',
                    'value'   => date( 'Y-m-d' ),
                    'compare' => '>=',
                    'type'    => 'DATE',
                ),
            ),
        ) );

        // Recent proposals
        $recent_proposals = get_posts( array(
            'post_type'      => 'mer_proposal',
            'posts_per_page' => 5,
            'orderby'        => 'date',
            'order'          => 'DESC',
        ) );

        // Revenue from accepted/invoiced/paid proposals
        global $wpdb;
        $revenue = $wpdb->get_var(
            "SELECT SUM(pm.meta_value) FROM {$wpdb->postmeta} pm
             JOIN {$wpdb->postmeta} ps ON pm.post_id = ps.post_id AND ps.meta_key = '_mer_proposal_status'
             WHERE pm.meta_key = '_mer_total'
             AND ps.meta_value IN ('accepted', 'invoiced', 'paid')"
        );
        $revenue = $revenue ? (float) $revenue : 0;

        // Pending proposals value
        $pending_val = $wpdb->get_var(
            "SELECT SUM(pm.meta_value) FROM {$wpdb->postmeta} pm
             JOIN {$wpdb->postmeta} ps ON pm.post_id = ps.post_id AND ps.meta_key = '_mer_proposal_status'
             WHERE pm.meta_key = '_mer_total'
             AND ps.meta_value IN ('draft', 'sent')"
        );
        $pending_val = $pending_val ? (float) $pending_val : 0;

        // Items in maintenance
        $maintenance_count = $wpdb->get_var(
            "SELECT COUNT(*) FROM {$wpdb->postmeta}
             WHERE meta_key = '_mer_item_status' AND meta_value = 'maintenance'"
        );
        ?>
        <div class="wrap mer-dashboard">
            <h1><?php _e( 'Event Rental Dashboard', 'munro-event-rental' ); ?></h1>

            <!-- Stats Cards -->
            <div class="mer-stats-grid">
                <div class="mer-stat-card mer-stat-blue">
                    <div class="mer-stat-icon dashicons dashicons-archive"></div>
                    <div class="mer-stat-info">
                        <h3><?php echo intval( $inventory_count ); ?></h3>
                        <p><?php _e( 'Inventory Items', 'munro-event-rental' ); ?></p>
                    </div>
                    <a href="<?php echo admin_url( 'edit.php?post_type=mer_inventory' ); ?>" class="mer-stat-link"><?php _e( 'View All', 'munro-event-rental' ); ?> &rarr;</a>
                </div>

                <div class="mer-stat-card mer-stat-green">
                    <div class="mer-stat-icon dashicons dashicons-calendar"></div>
                    <div class="mer-stat-info">
                        <h3><?php echo intval( $events_count ); ?></h3>
                        <p><?php _e( 'Events', 'munro-event-rental' ); ?></p>
                    </div>
                    <a href="<?php echo admin_url( 'edit.php?post_type=mer_event' ); ?>" class="mer-stat-link"><?php _e( 'View All', 'munro-event-rental' ); ?> &rarr;</a>
                </div>

                <div class="mer-stat-card mer-stat-purple">
                    <div class="mer-stat-icon dashicons dashicons-groups"></div>
                    <div class="mer-stat-info">
                        <h3><?php echo intval( $clients_count ); ?></h3>
                        <p><?php _e( 'Clients', 'munro-event-rental' ); ?></p>
                    </div>
                    <a href="<?php echo admin_url( 'edit.php?post_type=mer_client' ); ?>" class="mer-stat-link"><?php _e( 'View All', 'munro-event-rental' ); ?> &rarr;</a>
                </div>

                <div class="mer-stat-card mer-stat-orange">
                    <div class="mer-stat-icon dashicons dashicons-money-alt"></div>
                    <div class="mer-stat-info">
                        <h3>$<?php echo number_format( $revenue, 0 ); ?></h3>
                        <p><?php _e( 'Revenue', 'munro-event-rental' ); ?></p>
                    </div>
                    <a href="<?php echo admin_url( 'edit.php?post_type=mer_proposal' ); ?>" class="mer-stat-link"><?php _e( 'View Proposals', 'munro-event-rental' ); ?> &rarr;</a>
                </div>
            </div>

            <!-- Secondary stats -->
            <div class="mer-stats-secondary">
                <div class="mer-mini-stat">
                    <span class="mer-mini-label"><?php _e( 'Pipeline Value:', 'munro-event-rental' ); ?></span>
                    <span class="mer-mini-value" style="color:#3b82f6;">$<?php echo number_format( $pending_val, 0 ); ?></span>
                </div>
                <div class="mer-mini-stat">
                    <span class="mer-mini-label"><?php _e( 'Proposals:', 'munro-event-rental' ); ?></span>
                    <span class="mer-mini-value"><?php echo intval( $proposals_count ); ?></span>
                </div>
                <div class="mer-mini-stat">
                    <span class="mer-mini-label"><?php _e( 'In Maintenance:', 'munro-event-rental' ); ?></span>
                    <span class="mer-mini-value" style="color:<?php echo $maintenance_count > 0 ? '#ef4444' : '#22c55e'; ?>;"><?php echo intval( $maintenance_count ); ?></span>
                </div>
            </div>

            <div class="mer-dashboard-columns">
                <!-- Upcoming Events -->
                <div class="mer-dashboard-card">
                    <h2><?php _e( 'Upcoming Events', 'munro-event-rental' ); ?></h2>
                    <?php if ( empty( $upcoming ) ) : ?>
                        <p class="mer-empty"><?php _e( 'No upcoming events scheduled.', 'munro-event-rental' ); ?></p>
                    <?php else : ?>
                        <table class="widefat mer-dashboard-table">
                            <thead>
                                <tr>
                                    <th><?php _e( 'Event', 'munro-event-rental' ); ?></th>
                                    <th><?php _e( 'Date', 'munro-event-rental' ); ?></th>
                                    <th><?php _e( 'Client', 'munro-event-rental' ); ?></th>
                                    <th><?php _e( 'Status', 'munro-event-rental' ); ?></th>
                                </tr>
                            </thead>
                            <tbody>
                                <?php foreach ( $upcoming as $event ) :
                                    $evt_status = get_post_meta( $event->ID, '_mer_event_status', true ) ?: 'inquiry';
                                    $evt_date   = get_post_meta( $event->ID, '_mer_event_start', true );
                                    $client_id  = get_post_meta( $event->ID, '_mer_client_id', true );
                                    $status_colors = array( 'inquiry' => '#3b82f6', 'confirmed' => '#22c55e', 'in_progress' => '#f59e0b' );
                                ?>
                                <tr>
                                    <td><a href="<?php echo esc_url( get_edit_post_link( $event->ID ) ); ?>"><?php echo esc_html( $event->post_title ); ?></a></td>
                                    <td><?php echo $evt_date ? esc_html( date( 'M j, Y', strtotime( $evt_date ) ) ) : '—'; ?></td>
                                    <td><?php echo $client_id ? esc_html( get_the_title( $client_id ) ) : '—'; ?></td>
                                    <td><span style="color:<?php echo $status_colors[ $evt_status ] ?? '#6b7280'; ?>; font-weight:600;"><?php echo esc_html( ucfirst( str_replace( '_', ' ', $evt_status ) ) ); ?></span></td>
                                </tr>
                                <?php endforeach; ?>
                            </tbody>
                        </table>
                    <?php endif; ?>
                    <p class="mer-card-footer">
                        <a href="<?php echo admin_url( 'edit.php?post_type=mer_event' ); ?>"><?php _e( 'View All Events', 'munro-event-rental' ); ?> &rarr;</a>
                        <a href="<?php echo admin_url( 'post-new.php?post_type=mer_event' ); ?>" class="button button-primary"><?php _e( '+ New Event', 'munro-event-rental' ); ?></a>
                    </p>
                </div>

                <!-- Recent Proposals -->
                <div class="mer-dashboard-card">
                    <h2><?php _e( 'Recent Proposals', 'munro-event-rental' ); ?></h2>
                    <?php if ( empty( $recent_proposals ) ) : ?>
                        <p class="mer-empty"><?php _e( 'No proposals created yet.', 'munro-event-rental' ); ?></p>
                    <?php else : ?>
                        <table class="widefat mer-dashboard-table">
                            <thead>
                                <tr>
                                    <th><?php _e( 'Proposal', 'munro-event-rental' ); ?></th>
                                    <th><?php _e( 'Client', 'munro-event-rental' ); ?></th>
                                    <th><?php _e( 'Total', 'munro-event-rental' ); ?></th>
                                    <th><?php _e( 'Status', 'munro-event-rental' ); ?></th>
                                </tr>
                            </thead>
                            <tbody>
                                <?php foreach ( $recent_proposals as $prop ) :
                                    $prop_status = get_post_meta( $prop->ID, '_mer_proposal_status', true ) ?: 'draft';
                                    $prop_total  = get_post_meta( $prop->ID, '_mer_total', true );
                                    $client_id   = get_post_meta( $prop->ID, '_mer_client_id', true );
                                    $status_colors = array( 'draft' => '#6b7280', 'sent' => '#3b82f6', 'accepted' => '#22c55e', 'declined' => '#ef4444', 'invoiced' => '#f59e0b', 'paid' => '#10b981' );
                                ?>
                                <tr>
                                    <td><a href="<?php echo esc_url( get_edit_post_link( $prop->ID ) ); ?>"><?php echo esc_html( $prop->post_title ); ?></a></td>
                                    <td><?php echo $client_id ? esc_html( get_the_title( $client_id ) ) : '—'; ?></td>
                                    <td><?php echo $prop_total ? '$' . number_format( (float) $prop_total, 2 ) : '$0.00'; ?></td>
                                    <td><span style="color:<?php echo $status_colors[ $prop_status ] ?? '#6b7280'; ?>; font-weight:600;"><?php echo esc_html( ucfirst( $prop_status ) ); ?></span></td>
                                </tr>
                                <?php endforeach; ?>
                            </tbody>
                        </table>
                    <?php endif; ?>
                    <p class="mer-card-footer">
                        <a href="<?php echo admin_url( 'edit.php?post_type=mer_proposal' ); ?>"><?php _e( 'View All Proposals', 'munro-event-rental' ); ?> &rarr;</a>
                        <a href="<?php echo admin_url( 'post-new.php?post_type=mer_proposal' ); ?>" class="button button-primary"><?php _e( '+ New Proposal', 'munro-event-rental' ); ?></a>
                    </p>
                </div>
            </div>

            <!-- Quick Actions -->
            <div class="mer-quick-actions">
                <h2><?php _e( 'Quick Actions', 'munro-event-rental' ); ?></h2>
                <div class="mer-actions-grid">
                    <a href="<?php echo admin_url( 'post-new.php?post_type=mer_inventory' ); ?>" class="mer-action-btn">
                        <span class="dashicons dashicons-plus-alt"></span>
                        <?php _e( 'Add Inventory Item', 'munro-event-rental' ); ?>
                    </a>
                    <a href="<?php echo admin_url( 'post-new.php?post_type=mer_event' ); ?>" class="mer-action-btn">
                        <span class="dashicons dashicons-calendar"></span>
                        <?php _e( 'Create Event', 'munro-event-rental' ); ?>
                    </a>
                    <a href="<?php echo admin_url( 'post-new.php?post_type=mer_client' ); ?>" class="mer-action-btn">
                        <span class="dashicons dashicons-admin-users"></span>
                        <?php _e( 'Add Client', 'munro-event-rental' ); ?>
                    </a>
                    <a href="<?php echo admin_url( 'post-new.php?post_type=mer_proposal' ); ?>" class="mer-action-btn">
                        <span class="dashicons dashicons-media-document"></span>
                        <?php _e( 'Create Proposal', 'munro-event-rental' ); ?>
                    </a>
                </div>
            </div>
        </div>
        <?php
    }
}
