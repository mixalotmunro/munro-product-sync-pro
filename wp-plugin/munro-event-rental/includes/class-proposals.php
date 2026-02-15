<?php
if ( ! defined( 'ABSPATH' ) ) exit;

class MER_Proposals {

    public static function init() {
        add_action( 'template_redirect', array( __CLASS__, 'handle_public_proposal' ) );
        add_action( 'init', array( __CLASS__, 'register_rewrite_rules' ) );
        add_filter( 'query_vars', array( __CLASS__, 'query_vars' ) );
    }

    public static function register_rewrite_rules() {
        add_rewrite_rule( '^proposal/([0-9]+)/?$', 'index.php?mer_public_proposal=$matches[1]', 'top' );
    }

    public static function query_vars( $vars ) {
        $vars[] = 'mer_public_proposal';
        return $vars;
    }

    public static function handle_public_proposal() {
        $proposal_id = get_query_var( 'mer_public_proposal' );
        if ( ! $proposal_id ) return;

        $proposal = get_post( $proposal_id );
        if ( ! $proposal || $proposal->post_type !== 'mer_proposal' ) {
            wp_die( __( 'Proposal not found.', 'munro-event-rental' ), 404 );
        }

        self::render_public_proposal( $proposal );
        exit;
    }

    public static function render_public_proposal( $proposal ) {
        $client_id = get_post_meta( $proposal->ID, '_mer_client_id', true );
        $event_id  = get_post_meta( $proposal->ID, '_mer_event_id', true );
        $status    = get_post_meta( $proposal->ID, '_mer_proposal_status', true ) ?: 'draft';
        $valid     = get_post_meta( $proposal->ID, '_mer_valid_until', true );
        $notes     = get_post_meta( $proposal->ID, '_mer_proposal_notes', true );
        $terms     = get_post_meta( $proposal->ID, '_mer_terms', true );
        $subtotal  = get_post_meta( $proposal->ID, '_mer_subtotal', true ) ?: 0;
        $discount  = get_post_meta( $proposal->ID, '_mer_discount_amount', true ) ?: 0;
        $tax       = get_post_meta( $proposal->ID, '_mer_tax_amount', true ) ?: 0;
        $total     = get_post_meta( $proposal->ID, '_mer_total', true ) ?: 0;

        $client_name = $client_id ? get_the_title( $client_id ) : '';
        $event_name  = $event_id ? get_the_title( $event_id ) : '';
        $event_date  = $event_id ? get_post_meta( $event_id, '_mer_event_start', true ) : '';
        $venue       = $event_id ? get_post_meta( $event_id, '_mer_venue', true ) : '';

        global $wpdb;
        $items = $wpdb->get_results( $wpdb->prepare(
            "SELECT * FROM {$wpdb->prefix}mer_proposal_items WHERE proposal_id = %d ORDER BY sort_order ASC",
            $proposal->ID
        ) );

        $blog_name = get_bloginfo( 'name' );
        ?>
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <title><?php echo esc_html( $proposal->post_title ); ?> — <?php echo esc_html( $blog_name ); ?></title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1f2937; background: #f3f4f6; padding: 40px 20px; }
                .proposal-container { max-width: 800px; margin: 0 auto; background: #fff; border-radius: 12px; box-shadow: 0 4px 24px rgba(0,0,0,0.08); overflow: hidden; }
                .proposal-header { background: linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%); color: #fff; padding: 40px; }
                .proposal-header h1 { font-size: 28px; margin-bottom: 4px; }
                .proposal-header p { opacity: 0.85; font-size: 14px; }
                .proposal-meta { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; padding: 30px 40px; background: #f9fafb; border-bottom: 1px solid #e5e7eb; }
                .proposal-meta-group h3 { font-size: 12px; text-transform: uppercase; color: #6b7280; margin-bottom: 6px; letter-spacing: 0.05em; }
                .proposal-meta-group p { font-size: 15px; font-weight: 500; }
                .proposal-body { padding: 30px 40px; }
                .proposal-body h2 { font-size: 18px; margin-bottom: 16px; color: #374151; }
                table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
                th { background: #f9fafb; text-align: left; padding: 10px 12px; font-size: 12px; text-transform: uppercase; color: #6b7280; border-bottom: 2px solid #e5e7eb; }
                td { padding: 12px; border-bottom: 1px solid #f3f4f6; font-size: 14px; }
                .text-right { text-align: right; }
                .totals { max-width: 300px; margin-left: auto; margin-bottom: 30px; }
                .totals .row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; }
                .totals .row.grand { font-size: 20px; font-weight: 700; border-top: 2px solid #1e3a5f; padding-top: 12px; margin-top: 4px; color: #1e3a5f; }
                .notes-section { background: #f9fafb; border-radius: 8px; padding: 20px; margin-bottom: 20px; }
                .notes-section h3 { font-size: 13px; text-transform: uppercase; color: #6b7280; margin-bottom: 8px; }
                .notes-section p { font-size: 14px; line-height: 1.6; white-space: pre-wrap; }
                .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase; }
                .status-draft { background: #f3f4f6; color: #6b7280; }
                .status-sent { background: #dbeafe; color: #2563eb; }
                .status-accepted { background: #dcfce7; color: #16a34a; }
                .status-declined { background: #fee2e2; color: #dc2626; }
                .status-invoiced { background: #fef3c7; color: #d97706; }
                .status-paid { background: #d1fae5; color: #059669; }
                .footer { text-align: center; padding: 20px 40px 30px; color: #9ca3af; font-size: 12px; }
                @media print { body { background: #fff; padding: 0; } .proposal-container { box-shadow: none; } }
            </style>
        </head>
        <body>
            <div class="proposal-container">
                <div class="proposal-header">
                    <h1><?php echo esc_html( $proposal->post_title ); ?></h1>
                    <p><?php echo esc_html( $blog_name ); ?></p>
                </div>

                <div class="proposal-meta">
                    <div class="proposal-meta-group">
                        <h3><?php _e( 'Prepared For', 'munro-event-rental' ); ?></h3>
                        <p><?php echo esc_html( $client_name ?: 'N/A' ); ?></p>
                        <?php if ( $client_id ) :
                            $company = get_post_meta( $client_id, '_mer_company', true );
                            $email   = get_post_meta( $client_id, '_mer_email', true );
                            if ( $company ) echo '<p style="font-weight:400;color:#6b7280;font-size:13px;">' . esc_html( $company ) . '</p>';
                            if ( $email ) echo '<p style="font-weight:400;color:#6b7280;font-size:13px;">' . esc_html( $email ) . '</p>';
                        endif; ?>
                    </div>
                    <div class="proposal-meta-group" style="text-align:right;">
                        <h3><?php _e( 'Event Details', 'munro-event-rental' ); ?></h3>
                        <p><?php echo esc_html( $event_name ?: 'N/A' ); ?></p>
                        <?php if ( $event_date ) echo '<p style="font-weight:400;color:#6b7280;font-size:13px;">' . esc_html( date( 'F j, Y', strtotime( $event_date ) ) ) . '</p>'; ?>
                        <?php if ( $venue ) echo '<p style="font-weight:400;color:#6b7280;font-size:13px;">' . esc_html( $venue ) . '</p>'; ?>
                        <p style="margin-top:8px;"><span class="status-badge status-<?php echo esc_attr( $status ); ?>"><?php echo esc_html( ucfirst( $status ) ); ?></span></p>
                        <?php if ( $valid ) : ?>
                            <p style="font-weight:400;color:#6b7280;font-size:12px;margin-top:4px;">Valid until <?php echo esc_html( date( 'M j, Y', strtotime( $valid ) ) ); ?></p>
                        <?php endif; ?>
                    </div>
                </div>

                <div class="proposal-body">
                    <h2><?php _e( 'Rental Items', 'munro-event-rental' ); ?></h2>
                    <table>
                        <thead>
                            <tr>
                                <th><?php _e( 'Item', 'munro-event-rental' ); ?></th>
                                <th class="text-right"><?php _e( 'Qty', 'munro-event-rental' ); ?></th>
                                <th class="text-right"><?php _e( 'Unit Price', 'munro-event-rental' ); ?></th>
                                <th class="text-right"><?php _e( 'Total', 'munro-event-rental' ); ?></th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php if ( $items ) : foreach ( $items as $item ) :
                                $item_name  = get_the_title( $item->inventory_id );
                                $line_total = ( $item->quantity * $item->unit_price ) * ( 1 - $item->discount / 100 );
                            ?>
                            <tr>
                                <td><?php echo esc_html( $item_name ); ?></td>
                                <td class="text-right"><?php echo intval( $item->quantity ); ?></td>
                                <td class="text-right">$<?php echo number_format( (float) $item->unit_price, 2 ); ?></td>
                                <td class="text-right">$<?php echo number_format( $line_total, 2 ); ?></td>
                            </tr>
                            <?php endforeach; else : ?>
                            <tr><td colspan="4" style="text-align:center;color:#9ca3af;"><?php _e( 'No items', 'munro-event-rental' ); ?></td></tr>
                            <?php endif; ?>
                        </tbody>
                    </table>

                    <div class="totals">
                        <div class="row"><span><?php _e( 'Subtotal', 'munro-event-rental' ); ?></span><span>$<?php echo number_format( (float) $subtotal, 2 ); ?></span></div>
                        <?php if ( (float) $discount > 0 ) : ?>
                        <div class="row" style="color:#dc2626;"><span><?php _e( 'Discount', 'munro-event-rental' ); ?></span><span>-$<?php echo number_format( (float) $discount, 2 ); ?></span></div>
                        <?php endif; ?>
                        <?php if ( (float) $tax > 0 ) : ?>
                        <div class="row"><span><?php _e( 'Tax', 'munro-event-rental' ); ?></span><span>$<?php echo number_format( (float) $tax, 2 ); ?></span></div>
                        <?php endif; ?>
                        <div class="row grand"><span><?php _e( 'Total', 'munro-event-rental' ); ?></span><span>$<?php echo number_format( (float) $total, 2 ); ?></span></div>
                    </div>

                    <?php if ( $notes ) : ?>
                    <div class="notes-section">
                        <h3><?php _e( 'Notes', 'munro-event-rental' ); ?></h3>
                        <p><?php echo esc_html( $notes ); ?></p>
                    </div>
                    <?php endif; ?>

                    <?php if ( $terms ) : ?>
                    <div class="notes-section">
                        <h3><?php _e( 'Terms & Conditions', 'munro-event-rental' ); ?></h3>
                        <p><?php echo esc_html( $terms ); ?></p>
                    </div>
                    <?php endif; ?>
                </div>

                <div class="footer">
                    <p><?php echo esc_html( $blog_name ); ?> — <?php _e( 'Generated by Munro Event Rental Manager', 'munro-event-rental' ); ?></p>
                </div>
            </div>
        </body>
        </html>
        <?php
    }
}
