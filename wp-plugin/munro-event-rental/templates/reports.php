<?php
if ( ! defined( 'ABSPATH' ) ) exit;

global $wpdb;

// Revenue by status
$revenue_by_status = $wpdb->get_results(
    "SELECT ps.meta_value as status, COUNT(*) as count, COALESCE(SUM(pt.meta_value), 0) as total
     FROM {$wpdb->postmeta} ps
     JOIN {$wpdb->postmeta} pt ON ps.post_id = pt.post_id AND pt.meta_key = '_mer_total'
     JOIN {$wpdb->posts} p ON ps.post_id = p.ID AND p.post_type = 'mer_proposal'
     WHERE ps.meta_key = '_mer_proposal_status'
     GROUP BY ps.meta_value
     ORDER BY total DESC"
);

// Top inventory items by proposals
$top_items = $wpdb->get_results(
    "SELECT pi.inventory_id, p.post_title, COUNT(*) as times_rented, SUM(pi.quantity) as total_qty, SUM(pi.quantity * pi.unit_price) as total_revenue
     FROM {$wpdb->prefix}mer_proposal_items pi
     JOIN {$wpdb->posts} p ON pi.inventory_id = p.ID
     GROUP BY pi.inventory_id
     ORDER BY total_revenue DESC
     LIMIT 10"
);

// Events by status
$events_by_status = $wpdb->get_results(
    "SELECT pm.meta_value as status, COUNT(*) as count
     FROM {$wpdb->postmeta} pm
     JOIN {$wpdb->posts} p ON pm.post_id = p.ID AND p.post_type = 'mer_event'
     WHERE pm.meta_key = '_mer_event_status'
     GROUP BY pm.meta_value"
);

// Top clients by revenue
$top_clients = $wpdb->get_results(
    "SELECT pc.meta_value as client_id, c.post_title as client_name, COUNT(*) as proposals, COALESCE(SUM(pt.meta_value), 0) as total_revenue
     FROM {$wpdb->postmeta} pc
     JOIN {$wpdb->postmeta} pt ON pc.post_id = pt.post_id AND pt.meta_key = '_mer_total'
     JOIN {$wpdb->posts} p ON pc.post_id = p.ID AND p.post_type = 'mer_proposal'
     JOIN {$wpdb->posts} c ON pc.meta_value = c.ID
     WHERE pc.meta_key = '_mer_client_id' AND pc.meta_value != ''
     GROUP BY pc.meta_value
     ORDER BY total_revenue DESC
     LIMIT 10"
);

$status_labels = array( 'draft' => 'Draft', 'sent' => 'Sent', 'accepted' => 'Accepted', 'declined' => 'Declined', 'invoiced' => 'Invoiced', 'paid' => 'Paid' );
$event_status_labels = array( 'inquiry' => 'Inquiry', 'confirmed' => 'Confirmed', 'in_progress' => 'In Progress', 'completed' => 'Completed', 'cancelled' => 'Cancelled' );
?>

<div class="wrap mer-reports">
    <h1><?php _e( 'Reports & Analytics', 'munro-event-rental' ); ?></h1>

    <div class="mer-report-grid">
        <!-- Revenue by Proposal Status -->
        <div class="mer-report-card">
            <h2><?php _e( 'Revenue by Proposal Status', 'munro-event-rental' ); ?></h2>
            <table class="widefat mer-report-table">
                <thead>
                    <tr>
                        <th><?php _e( 'Status', 'munro-event-rental' ); ?></th>
                        <th><?php _e( 'Count', 'munro-event-rental' ); ?></th>
                        <th style="text-align:right;"><?php _e( 'Total Value', 'munro-event-rental' ); ?></th>
                    </tr>
                </thead>
                <tbody>
                    <?php if ( $revenue_by_status ) : foreach ( $revenue_by_status as $row ) : ?>
                    <tr>
                        <td><strong><?php echo esc_html( $status_labels[ $row->status ] ?? ucfirst( $row->status ) ); ?></strong></td>
                        <td><?php echo intval( $row->count ); ?></td>
                        <td style="text-align:right; font-weight:600;">$<?php echo number_format( (float) $row->total, 2 ); ?></td>
                    </tr>
                    <?php endforeach; else : ?>
                    <tr><td colspan="3" style="text-align:center; color:#9ca3af;"><?php _e( 'No data yet', 'munro-event-rental' ); ?></td></tr>
                    <?php endif; ?>
                </tbody>
            </table>
        </div>

        <!-- Events by Status -->
        <div class="mer-report-card">
            <h2><?php _e( 'Events by Status', 'munro-event-rental' ); ?></h2>
            <table class="widefat mer-report-table">
                <thead>
                    <tr>
                        <th><?php _e( 'Status', 'munro-event-rental' ); ?></th>
                        <th style="text-align:right;"><?php _e( 'Count', 'munro-event-rental' ); ?></th>
                    </tr>
                </thead>
                <tbody>
                    <?php if ( $events_by_status ) : foreach ( $events_by_status as $row ) : ?>
                    <tr>
                        <td><strong><?php echo esc_html( $event_status_labels[ $row->status ] ?? ucfirst( str_replace( '_', ' ', $row->status ) ) ); ?></strong></td>
                        <td style="text-align:right; font-weight:600;"><?php echo intval( $row->count ); ?></td>
                    </tr>
                    <?php endforeach; else : ?>
                    <tr><td colspan="2" style="text-align:center; color:#9ca3af;"><?php _e( 'No data yet', 'munro-event-rental' ); ?></td></tr>
                    <?php endif; ?>
                </tbody>
            </table>
        </div>

        <!-- Top Inventory Items -->
        <div class="mer-report-card">
            <h2><?php _e( 'Top Rental Items', 'munro-event-rental' ); ?></h2>
            <table class="widefat mer-report-table">
                <thead>
                    <tr>
                        <th><?php _e( 'Item', 'munro-event-rental' ); ?></th>
                        <th><?php _e( 'Times Rented', 'munro-event-rental' ); ?></th>
                        <th><?php _e( 'Total Qty', 'munro-event-rental' ); ?></th>
                        <th style="text-align:right;"><?php _e( 'Revenue', 'munro-event-rental' ); ?></th>
                    </tr>
                </thead>
                <tbody>
                    <?php if ( $top_items ) : foreach ( $top_items as $row ) : ?>
                    <tr>
                        <td><a href="<?php echo esc_url( get_edit_post_link( $row->inventory_id ) ); ?>"><?php echo esc_html( $row->post_title ); ?></a></td>
                        <td><?php echo intval( $row->times_rented ); ?></td>
                        <td><?php echo intval( $row->total_qty ); ?></td>
                        <td style="text-align:right; font-weight:600;">$<?php echo number_format( (float) $row->total_revenue, 2 ); ?></td>
                    </tr>
                    <?php endforeach; else : ?>
                    <tr><td colspan="4" style="text-align:center; color:#9ca3af;"><?php _e( 'No data yet', 'munro-event-rental' ); ?></td></tr>
                    <?php endif; ?>
                </tbody>
            </table>
        </div>

        <!-- Top Clients -->
        <div class="mer-report-card">
            <h2><?php _e( 'Top Clients by Revenue', 'munro-event-rental' ); ?></h2>
            <table class="widefat mer-report-table">
                <thead>
                    <tr>
                        <th><?php _e( 'Client', 'munro-event-rental' ); ?></th>
                        <th><?php _e( 'Proposals', 'munro-event-rental' ); ?></th>
                        <th style="text-align:right;"><?php _e( 'Revenue', 'munro-event-rental' ); ?></th>
                    </tr>
                </thead>
                <tbody>
                    <?php if ( $top_clients ) : foreach ( $top_clients as $row ) : ?>
                    <tr>
                        <td><a href="<?php echo esc_url( get_edit_post_link( $row->client_id ) ); ?>"><?php echo esc_html( $row->client_name ); ?></a></td>
                        <td><?php echo intval( $row->proposals ); ?></td>
                        <td style="text-align:right; font-weight:600;">$<?php echo number_format( (float) $row->total_revenue, 2 ); ?></td>
                    </tr>
                    <?php endforeach; else : ?>
                    <tr><td colspan="3" style="text-align:center; color:#9ca3af;"><?php _e( 'No data yet', 'munro-event-rental' ); ?></td></tr>
                    <?php endif; ?>
                </tbody>
            </table>
        </div>
    </div>
</div>
