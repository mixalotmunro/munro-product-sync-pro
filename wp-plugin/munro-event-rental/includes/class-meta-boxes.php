<?php
if ( ! defined( 'ABSPATH' ) ) exit;

class MER_Meta_Boxes {

    public static function init() {
        add_action( 'add_meta_boxes', array( __CLASS__, 'register_meta_boxes' ) );
        add_action( 'save_post', array( __CLASS__, 'save_inventory_meta' ) );
        add_action( 'save_post', array( __CLASS__, 'save_event_meta' ) );
        add_action( 'save_post', array( __CLASS__, 'save_client_meta' ) );
        add_action( 'save_post', array( __CLASS__, 'save_proposal_meta' ) );
    }

    public static function register_meta_boxes() {
        // Inventory meta boxes
        add_meta_box( 'mer_inventory_details', __( 'Item Details', 'munro-event-rental' ), array( __CLASS__, 'render_inventory_details' ), 'mer_inventory', 'normal', 'high' );
        add_meta_box( 'mer_inventory_pricing', __( 'Pricing', 'munro-event-rental' ), array( __CLASS__, 'render_inventory_pricing' ), 'mer_inventory', 'side', 'high' );

        // Event meta boxes
        add_meta_box( 'mer_event_details', __( 'Event Details', 'munro-event-rental' ), array( __CLASS__, 'render_event_details' ), 'mer_event', 'normal', 'high' );
        add_meta_box( 'mer_event_logistics', __( 'Logistics', 'munro-event-rental' ), array( __CLASS__, 'render_event_logistics' ), 'mer_event', 'side', 'high' );

        // Client meta boxes
        add_meta_box( 'mer_client_details', __( 'Contact Information', 'munro-event-rental' ), array( __CLASS__, 'render_client_details' ), 'mer_client', 'normal', 'high' );
        add_meta_box( 'mer_client_history', __( 'Event History', 'munro-event-rental' ), array( __CLASS__, 'render_client_history' ), 'mer_client', 'side', 'default' );

        // Proposal meta boxes
        add_meta_box( 'mer_proposal_details', __( 'Proposal Details', 'munro-event-rental' ), array( __CLASS__, 'render_proposal_details' ), 'mer_proposal', 'normal', 'high' );
        add_meta_box( 'mer_proposal_items', __( 'Line Items', 'munro-event-rental' ), array( __CLASS__, 'render_proposal_items' ), 'mer_proposal', 'normal', 'default' );
        add_meta_box( 'mer_proposal_totals', __( 'Totals & Payments', 'munro-event-rental' ), array( __CLASS__, 'render_proposal_totals' ), 'mer_proposal', 'side', 'high' );
    }

    // ── INVENTORY ──────────────────────────────────────────────

    public static function render_inventory_details( $post ) {
        wp_nonce_field( 'mer_inventory_nonce', 'mer_inventory_nonce_field' );
        $sku         = get_post_meta( $post->ID, '_mer_sku', true );
        $qty_owned   = get_post_meta( $post->ID, '_mer_quantity_owned', true );
        $condition   = get_post_meta( $post->ID, '_mer_condition', true ) ?: 'excellent';
        $status      = get_post_meta( $post->ID, '_mer_item_status', true ) ?: 'available';
        $dimensions  = get_post_meta( $post->ID, '_mer_dimensions', true );
        $weight      = get_post_meta( $post->ID, '_mer_weight', true );
        $color       = get_post_meta( $post->ID, '_mer_color', true );
        $notes       = get_post_meta( $post->ID, '_mer_notes', true );
        ?>
        <div class="mer-meta-grid">
            <div class="mer-field">
                <label for="mer_sku"><?php _e( 'SKU / Item Code', 'munro-event-rental' ); ?></label>
                <input type="text" id="mer_sku" name="mer_sku" value="<?php echo esc_attr( $sku ); ?>" placeholder="e.g. TBL-001" />
            </div>
            <div class="mer-field">
                <label for="mer_quantity_owned"><?php _e( 'Quantity Owned', 'munro-event-rental' ); ?></label>
                <input type="number" id="mer_quantity_owned" name="mer_quantity_owned" value="<?php echo esc_attr( $qty_owned ); ?>" min="0" />
            </div>
            <div class="mer-field">
                <label for="mer_item_status"><?php _e( 'Status', 'munro-event-rental' ); ?></label>
                <select id="mer_item_status" name="mer_item_status">
                    <option value="available" <?php selected( $status, 'available' ); ?>>Available</option>
                    <option value="reserved" <?php selected( $status, 'reserved' ); ?>>Reserved</option>
                    <option value="maintenance" <?php selected( $status, 'maintenance' ); ?>>In Maintenance</option>
                    <option value="retired" <?php selected( $status, 'retired' ); ?>>Retired</option>
                </select>
            </div>
            <div class="mer-field">
                <label for="mer_condition"><?php _e( 'Condition', 'munro-event-rental' ); ?></label>
                <select id="mer_condition" name="mer_condition">
                    <option value="excellent" <?php selected( $condition, 'excellent' ); ?>>Excellent</option>
                    <option value="good" <?php selected( $condition, 'good' ); ?>>Good</option>
                    <option value="fair" <?php selected( $condition, 'fair' ); ?>>Fair</option>
                    <option value="poor" <?php selected( $condition, 'poor' ); ?>>Poor</option>
                </select>
            </div>
            <div class="mer-field">
                <label for="mer_dimensions"><?php _e( 'Dimensions', 'munro-event-rental' ); ?></label>
                <input type="text" id="mer_dimensions" name="mer_dimensions" value="<?php echo esc_attr( $dimensions ); ?>" placeholder="e.g. 6ft x 30in" />
            </div>
            <div class="mer-field">
                <label for="mer_weight"><?php _e( 'Weight (lbs)', 'munro-event-rental' ); ?></label>
                <input type="text" id="mer_weight" name="mer_weight" value="<?php echo esc_attr( $weight ); ?>" placeholder="e.g. 45" />
            </div>
            <div class="mer-field">
                <label for="mer_color"><?php _e( 'Color / Finish', 'munro-event-rental' ); ?></label>
                <input type="text" id="mer_color" name="mer_color" value="<?php echo esc_attr( $color ); ?>" placeholder="e.g. White, Mahogany" />
            </div>
            <div class="mer-field mer-field-full">
                <label for="mer_notes"><?php _e( 'Internal Notes', 'munro-event-rental' ); ?></label>
                <textarea id="mer_notes" name="mer_notes" rows="3"><?php echo esc_textarea( $notes ); ?></textarea>
            </div>
        </div>
        <?php
    }

    public static function render_inventory_pricing( $post ) {
        $rental_price   = get_post_meta( $post->ID, '_mer_rental_price', true );
        $purchase_price = get_post_meta( $post->ID, '_mer_purchase_price', true );
        $replacement    = get_post_meta( $post->ID, '_mer_replacement_cost', true );
        ?>
        <div class="mer-side-fields">
            <div class="mer-field">
                <label for="mer_rental_price"><?php _e( 'Rental Price ($)', 'munro-event-rental' ); ?></label>
                <input type="number" id="mer_rental_price" name="mer_rental_price" value="<?php echo esc_attr( $rental_price ); ?>" step="0.01" min="0" />
            </div>
            <div class="mer-field">
                <label for="mer_purchase_price"><?php _e( 'Purchase Cost ($)', 'munro-event-rental' ); ?></label>
                <input type="number" id="mer_purchase_price" name="mer_purchase_price" value="<?php echo esc_attr( $purchase_price ); ?>" step="0.01" min="0" />
            </div>
            <div class="mer-field">
                <label for="mer_replacement_cost"><?php _e( 'Replacement Cost ($)', 'munro-event-rental' ); ?></label>
                <input type="number" id="mer_replacement_cost" name="mer_replacement_cost" value="<?php echo esc_attr( $replacement ); ?>" step="0.01" min="0" />
            </div>
        </div>
        <?php
    }

    public static function save_inventory_meta( $post_id ) {
        if ( ! isset( $_POST['mer_inventory_nonce_field'] ) || ! wp_verify_nonce( $_POST['mer_inventory_nonce_field'], 'mer_inventory_nonce' ) ) return;
        if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) return;
        if ( get_post_type( $post_id ) !== 'mer_inventory' ) return;

        $fields = array(
            'mer_sku'              => '_mer_sku',
            'mer_quantity_owned'   => '_mer_quantity_owned',
            'mer_item_status'      => '_mer_item_status',
            'mer_condition'        => '_mer_condition',
            'mer_dimensions'       => '_mer_dimensions',
            'mer_weight'           => '_mer_weight',
            'mer_color'            => '_mer_color',
            'mer_notes'            => '_mer_notes',
            'mer_rental_price'     => '_mer_rental_price',
            'mer_purchase_price'   => '_mer_purchase_price',
            'mer_replacement_cost' => '_mer_replacement_cost',
        );

        foreach ( $fields as $field => $meta_key ) {
            if ( isset( $_POST[ $field ] ) ) {
                update_post_meta( $post_id, $meta_key, sanitize_text_field( $_POST[ $field ] ) );
            }
        }
    }

    // ── EVENTS ─────────────────────────────────────────────────

    public static function render_event_details( $post ) {
        wp_nonce_field( 'mer_event_nonce', 'mer_event_nonce_field' );
        $client_id  = get_post_meta( $post->ID, '_mer_client_id', true );
        $start      = get_post_meta( $post->ID, '_mer_event_start', true );
        $end        = get_post_meta( $post->ID, '_mer_event_end', true );
        $venue      = get_post_meta( $post->ID, '_mer_venue', true );
        $venue_addr = get_post_meta( $post->ID, '_mer_venue_address', true );
        $status     = get_post_meta( $post->ID, '_mer_event_status', true ) ?: 'inquiry';
        $guests     = get_post_meta( $post->ID, '_mer_guest_count', true );
        $contact    = get_post_meta( $post->ID, '_mer_onsite_contact', true );
        $contact_ph = get_post_meta( $post->ID, '_mer_onsite_phone', true );

        // Get clients for dropdown
        $clients = get_posts( array( 'post_type' => 'mer_client', 'posts_per_page' => -1, 'orderby' => 'title', 'order' => 'ASC' ) );
        ?>
        <div class="mer-meta-grid">
            <div class="mer-field">
                <label for="mer_client_id"><?php _e( 'Client', 'munro-event-rental' ); ?></label>
                <select id="mer_client_id" name="mer_client_id">
                    <option value=""><?php _e( '— Select Client —', 'munro-event-rental' ); ?></option>
                    <?php foreach ( $clients as $client ) : ?>
                        <option value="<?php echo $client->ID; ?>" <?php selected( $client_id, $client->ID ); ?>><?php echo esc_html( $client->post_title ); ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
            <div class="mer-field">
                <label for="mer_event_status"><?php _e( 'Status', 'munro-event-rental' ); ?></label>
                <select id="mer_event_status" name="mer_event_status">
                    <option value="inquiry" <?php selected( $status, 'inquiry' ); ?>>Inquiry</option>
                    <option value="confirmed" <?php selected( $status, 'confirmed' ); ?>>Confirmed</option>
                    <option value="in_progress" <?php selected( $status, 'in_progress' ); ?>>In Progress</option>
                    <option value="completed" <?php selected( $status, 'completed' ); ?>>Completed</option>
                    <option value="cancelled" <?php selected( $status, 'cancelled' ); ?>>Cancelled</option>
                </select>
            </div>
            <div class="mer-field">
                <label for="mer_event_start"><?php _e( 'Start Date', 'munro-event-rental' ); ?></label>
                <input type="date" id="mer_event_start" name="mer_event_start" value="<?php echo esc_attr( $start ); ?>" />
            </div>
            <div class="mer-field">
                <label for="mer_event_end"><?php _e( 'End Date', 'munro-event-rental' ); ?></label>
                <input type="date" id="mer_event_end" name="mer_event_end" value="<?php echo esc_attr( $end ); ?>" />
            </div>
            <div class="mer-field">
                <label for="mer_venue"><?php _e( 'Venue Name', 'munro-event-rental' ); ?></label>
                <input type="text" id="mer_venue" name="mer_venue" value="<?php echo esc_attr( $venue ); ?>" placeholder="e.g. Grand Ballroom" />
            </div>
            <div class="mer-field">
                <label for="mer_guest_count"><?php _e( 'Guest Count', 'munro-event-rental' ); ?></label>
                <input type="number" id="mer_guest_count" name="mer_guest_count" value="<?php echo esc_attr( $guests ); ?>" min="0" />
            </div>
            <div class="mer-field mer-field-full">
                <label for="mer_venue_address"><?php _e( 'Venue Address', 'munro-event-rental' ); ?></label>
                <textarea id="mer_venue_address" name="mer_venue_address" rows="2"><?php echo esc_textarea( $venue_addr ); ?></textarea>
            </div>
            <div class="mer-field">
                <label for="mer_onsite_contact"><?php _e( 'On-Site Contact', 'munro-event-rental' ); ?></label>
                <input type="text" id="mer_onsite_contact" name="mer_onsite_contact" value="<?php echo esc_attr( $contact ); ?>" />
            </div>
            <div class="mer-field">
                <label for="mer_onsite_phone"><?php _e( 'Contact Phone', 'munro-event-rental' ); ?></label>
                <input type="text" id="mer_onsite_phone" name="mer_onsite_phone" value="<?php echo esc_attr( $contact_ph ); ?>" />
            </div>
        </div>
        <?php
    }

    public static function render_event_logistics( $post ) {
        $setup_date   = get_post_meta( $post->ID, '_mer_setup_date', true );
        $pickup_date  = get_post_meta( $post->ID, '_mer_pickup_date', true );
        $delivery_fee = get_post_meta( $post->ID, '_mer_delivery_fee', true );
        $setup_notes  = get_post_meta( $post->ID, '_mer_setup_notes', true );
        ?>
        <div class="mer-side-fields">
            <div class="mer-field">
                <label for="mer_setup_date"><?php _e( 'Setup Date', 'munro-event-rental' ); ?></label>
                <input type="date" id="mer_setup_date" name="mer_setup_date" value="<?php echo esc_attr( $setup_date ); ?>" />
            </div>
            <div class="mer-field">
                <label for="mer_pickup_date"><?php _e( 'Pickup Date', 'munro-event-rental' ); ?></label>
                <input type="date" id="mer_pickup_date" name="mer_pickup_date" value="<?php echo esc_attr( $pickup_date ); ?>" />
            </div>
            <div class="mer-field">
                <label for="mer_delivery_fee"><?php _e( 'Delivery Fee ($)', 'munro-event-rental' ); ?></label>
                <input type="number" id="mer_delivery_fee" name="mer_delivery_fee" value="<?php echo esc_attr( $delivery_fee ); ?>" step="0.01" min="0" />
            </div>
            <div class="mer-field">
                <label for="mer_setup_notes"><?php _e( 'Setup Notes', 'munro-event-rental' ); ?></label>
                <textarea id="mer_setup_notes" name="mer_setup_notes" rows="3"><?php echo esc_textarea( $setup_notes ); ?></textarea>
            </div>
        </div>
        <?php
    }

    public static function save_event_meta( $post_id ) {
        if ( ! isset( $_POST['mer_event_nonce_field'] ) || ! wp_verify_nonce( $_POST['mer_event_nonce_field'], 'mer_event_nonce' ) ) return;
        if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) return;
        if ( get_post_type( $post_id ) !== 'mer_event' ) return;

        $fields = array(
            'mer_client_id'      => '_mer_client_id',
            'mer_event_start'    => '_mer_event_start',
            'mer_event_end'      => '_mer_event_end',
            'mer_venue'          => '_mer_venue',
            'mer_venue_address'  => '_mer_venue_address',
            'mer_event_status'   => '_mer_event_status',
            'mer_guest_count'    => '_mer_guest_count',
            'mer_onsite_contact' => '_mer_onsite_contact',
            'mer_onsite_phone'   => '_mer_onsite_phone',
            'mer_setup_date'     => '_mer_setup_date',
            'mer_pickup_date'    => '_mer_pickup_date',
            'mer_delivery_fee'   => '_mer_delivery_fee',
            'mer_setup_notes'    => '_mer_setup_notes',
        );

        foreach ( $fields as $field => $meta_key ) {
            if ( isset( $_POST[ $field ] ) ) {
                update_post_meta( $post_id, $meta_key, sanitize_text_field( $_POST[ $field ] ) );
            }
        }
    }

    // ── CLIENTS ────────────────────────────────────────────────

    public static function render_client_details( $post ) {
        wp_nonce_field( 'mer_client_nonce', 'mer_client_nonce_field' );
        $company  = get_post_meta( $post->ID, '_mer_company', true );
        $email    = get_post_meta( $post->ID, '_mer_email', true );
        $phone    = get_post_meta( $post->ID, '_mer_phone', true );
        $address  = get_post_meta( $post->ID, '_mer_address', true );
        $city     = get_post_meta( $post->ID, '_mer_city', true );
        $state    = get_post_meta( $post->ID, '_mer_state', true );
        $zip      = get_post_meta( $post->ID, '_mer_zip', true );
        $website  = get_post_meta( $post->ID, '_mer_website', true );
        $notes    = get_post_meta( $post->ID, '_mer_client_notes', true );
        $source   = get_post_meta( $post->ID, '_mer_lead_source', true );
        ?>
        <div class="mer-meta-grid">
            <div class="mer-field">
                <label for="mer_company"><?php _e( 'Company / Organization', 'munro-event-rental' ); ?></label>
                <input type="text" id="mer_company" name="mer_company" value="<?php echo esc_attr( $company ); ?>" />
            </div>
            <div class="mer-field">
                <label for="mer_email"><?php _e( 'Email', 'munro-event-rental' ); ?></label>
                <input type="email" id="mer_email" name="mer_email" value="<?php echo esc_attr( $email ); ?>" />
            </div>
            <div class="mer-field">
                <label for="mer_phone"><?php _e( 'Phone', 'munro-event-rental' ); ?></label>
                <input type="text" id="mer_phone" name="mer_phone" value="<?php echo esc_attr( $phone ); ?>" />
            </div>
            <div class="mer-field">
                <label for="mer_website"><?php _e( 'Website', 'munro-event-rental' ); ?></label>
                <input type="url" id="mer_website" name="mer_website" value="<?php echo esc_attr( $website ); ?>" />
            </div>
            <div class="mer-field mer-field-full">
                <label for="mer_address"><?php _e( 'Street Address', 'munro-event-rental' ); ?></label>
                <input type="text" id="mer_address" name="mer_address" value="<?php echo esc_attr( $address ); ?>" />
            </div>
            <div class="mer-field">
                <label for="mer_city"><?php _e( 'City', 'munro-event-rental' ); ?></label>
                <input type="text" id="mer_city" name="mer_city" value="<?php echo esc_attr( $city ); ?>" />
            </div>
            <div class="mer-field">
                <label for="mer_state"><?php _e( 'State', 'munro-event-rental' ); ?></label>
                <input type="text" id="mer_state" name="mer_state" value="<?php echo esc_attr( $state ); ?>" />
            </div>
            <div class="mer-field">
                <label for="mer_zip"><?php _e( 'ZIP Code', 'munro-event-rental' ); ?></label>
                <input type="text" id="mer_zip" name="mer_zip" value="<?php echo esc_attr( $zip ); ?>" />
            </div>
            <div class="mer-field">
                <label for="mer_lead_source"><?php _e( 'Lead Source', 'munro-event-rental' ); ?></label>
                <select id="mer_lead_source" name="mer_lead_source">
                    <option value=""><?php _e( '— Select —', 'munro-event-rental' ); ?></option>
                    <option value="referral" <?php selected( $source, 'referral' ); ?>>Referral</option>
                    <option value="website" <?php selected( $source, 'website' ); ?>>Website</option>
                    <option value="social_media" <?php selected( $source, 'social_media' ); ?>>Social Media</option>
                    <option value="google" <?php selected( $source, 'google' ); ?>>Google Search</option>
                    <option value="event" <?php selected( $source, 'event' ); ?>>Event / Trade Show</option>
                    <option value="repeat" <?php selected( $source, 'repeat' ); ?>>Repeat Client</option>
                    <option value="other" <?php selected( $source, 'other' ); ?>>Other</option>
                </select>
            </div>
            <div class="mer-field mer-field-full">
                <label for="mer_client_notes"><?php _e( 'Notes', 'munro-event-rental' ); ?></label>
                <textarea id="mer_client_notes" name="mer_client_notes" rows="3"><?php echo esc_textarea( $notes ); ?></textarea>
            </div>
        </div>
        <?php
    }

    public static function render_client_history( $post ) {
        $events = get_posts( array(
            'post_type'      => 'mer_event',
            'meta_key'       => '_mer_client_id',
            'meta_value'     => $post->ID,
            'posts_per_page' => 10,
            'orderby'        => 'date',
            'order'          => 'DESC',
        ) );

        if ( empty( $events ) ) {
            echo '<p style="color:#6b7280;">' . __( 'No events yet.', 'munro-event-rental' ) . '</p>';
            return;
        }

        echo '<ul class="mer-client-events">';
        foreach ( $events as $event ) {
            $status = get_post_meta( $event->ID, '_mer_event_status', true ) ?: 'inquiry';
            $date   = get_post_meta( $event->ID, '_mer_event_start', true );
            printf(
                '<li><a href="%s"><strong>%s</strong></a><br><span style="color:#6b7280;">%s — %s</span></li>',
                esc_url( get_edit_post_link( $event->ID ) ),
                esc_html( $event->post_title ),
                $date ? esc_html( date( 'M j, Y', strtotime( $date ) ) ) : 'No date',
                esc_html( ucfirst( str_replace( '_', ' ', $status ) ) )
            );
        }
        echo '</ul>';
    }

    public static function save_client_meta( $post_id ) {
        if ( ! isset( $_POST['mer_client_nonce_field'] ) || ! wp_verify_nonce( $_POST['mer_client_nonce_field'], 'mer_client_nonce' ) ) return;
        if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) return;
        if ( get_post_type( $post_id ) !== 'mer_client' ) return;

        $fields = array(
            'mer_company'      => '_mer_company',
            'mer_email'        => '_mer_email',
            'mer_phone'        => '_mer_phone',
            'mer_address'      => '_mer_address',
            'mer_city'         => '_mer_city',
            'mer_state'        => '_mer_state',
            'mer_zip'          => '_mer_zip',
            'mer_website'      => '_mer_website',
            'mer_client_notes' => '_mer_client_notes',
            'mer_lead_source'  => '_mer_lead_source',
        );

        foreach ( $fields as $field => $meta_key ) {
            if ( isset( $_POST[ $field ] ) ) {
                update_post_meta( $post_id, $meta_key, sanitize_text_field( $_POST[ $field ] ) );
            }
        }
    }

    // ── PROPOSALS ──────────────────────────────────────────────

    public static function render_proposal_details( $post ) {
        wp_nonce_field( 'mer_proposal_nonce', 'mer_proposal_nonce_field' );
        $client_id = get_post_meta( $post->ID, '_mer_client_id', true );
        $event_id  = get_post_meta( $post->ID, '_mer_event_id', true );
        $status    = get_post_meta( $post->ID, '_mer_proposal_status', true ) ?: 'draft';
        $valid     = get_post_meta( $post->ID, '_mer_valid_until', true );
        $tax_rate  = get_post_meta( $post->ID, '_mer_tax_rate', true ) ?: '0';
        $disc_pct  = get_post_meta( $post->ID, '_mer_discount_pct', true ) ?: '0';
        $notes     = get_post_meta( $post->ID, '_mer_proposal_notes', true );
        $terms     = get_post_meta( $post->ID, '_mer_terms', true );

        $clients = get_posts( array( 'post_type' => 'mer_client', 'posts_per_page' => -1, 'orderby' => 'title', 'order' => 'ASC' ) );
        $events  = get_posts( array( 'post_type' => 'mer_event', 'posts_per_page' => -1, 'orderby' => 'title', 'order' => 'ASC' ) );
        ?>
        <div class="mer-meta-grid">
            <div class="mer-field">
                <label for="mer_prop_client_id"><?php _e( 'Client', 'munro-event-rental' ); ?></label>
                <select id="mer_prop_client_id" name="mer_prop_client_id">
                    <option value=""><?php _e( '— Select Client —', 'munro-event-rental' ); ?></option>
                    <?php foreach ( $clients as $c ) : ?>
                        <option value="<?php echo $c->ID; ?>" <?php selected( $client_id, $c->ID ); ?>><?php echo esc_html( $c->post_title ); ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
            <div class="mer-field">
                <label for="mer_prop_event_id"><?php _e( 'Event', 'munro-event-rental' ); ?></label>
                <select id="mer_prop_event_id" name="mer_prop_event_id">
                    <option value=""><?php _e( '— Select Event —', 'munro-event-rental' ); ?></option>
                    <?php foreach ( $events as $e ) : ?>
                        <option value="<?php echo $e->ID; ?>" <?php selected( $event_id, $e->ID ); ?>><?php echo esc_html( $e->post_title ); ?></option>
                    <?php endforeach; ?>
                </select>
            </div>
            <div class="mer-field">
                <label for="mer_proposal_status"><?php _e( 'Status', 'munro-event-rental' ); ?></label>
                <select id="mer_proposal_status" name="mer_proposal_status">
                    <option value="draft" <?php selected( $status, 'draft' ); ?>>Draft</option>
                    <option value="sent" <?php selected( $status, 'sent' ); ?>>Sent</option>
                    <option value="accepted" <?php selected( $status, 'accepted' ); ?>>Accepted</option>
                    <option value="declined" <?php selected( $status, 'declined' ); ?>>Declined</option>
                    <option value="invoiced" <?php selected( $status, 'invoiced' ); ?>>Invoiced</option>
                    <option value="paid" <?php selected( $status, 'paid' ); ?>>Paid</option>
                </select>
            </div>
            <div class="mer-field">
                <label for="mer_valid_until"><?php _e( 'Valid Until', 'munro-event-rental' ); ?></label>
                <input type="date" id="mer_valid_until" name="mer_valid_until" value="<?php echo esc_attr( $valid ); ?>" />
            </div>
            <div class="mer-field">
                <label for="mer_tax_rate"><?php _e( 'Tax Rate (%)', 'munro-event-rental' ); ?></label>
                <input type="number" id="mer_tax_rate" name="mer_tax_rate" value="<?php echo esc_attr( $tax_rate ); ?>" step="0.01" min="0" max="100" />
            </div>
            <div class="mer-field">
                <label for="mer_discount_pct"><?php _e( 'Discount (%)', 'munro-event-rental' ); ?></label>
                <input type="number" id="mer_discount_pct" name="mer_discount_pct" value="<?php echo esc_attr( $disc_pct ); ?>" step="0.01" min="0" max="100" />
            </div>
            <div class="mer-field mer-field-full">
                <label for="mer_proposal_notes"><?php _e( 'Notes to Client', 'munro-event-rental' ); ?></label>
                <textarea id="mer_proposal_notes" name="mer_proposal_notes" rows="3"><?php echo esc_textarea( $notes ); ?></textarea>
            </div>
            <div class="mer-field mer-field-full">
                <label for="mer_terms"><?php _e( 'Terms & Conditions', 'munro-event-rental' ); ?></label>
                <textarea id="mer_terms" name="mer_terms" rows="3"><?php echo esc_textarea( $terms ); ?></textarea>
            </div>
        </div>
        <?php
    }

    public static function render_proposal_items( $post ) {
        global $wpdb;
        $items = $wpdb->get_results( $wpdb->prepare(
            "SELECT * FROM {$wpdb->prefix}mer_proposal_items WHERE proposal_id = %d ORDER BY sort_order ASC",
            $post->ID
        ) );

        $inventory = get_posts( array( 'post_type' => 'mer_inventory', 'posts_per_page' => -1, 'orderby' => 'title', 'order' => 'ASC' ) );
        ?>
        <div id="mer-line-items">
            <table class="mer-items-table widefat">
                <thead>
                    <tr>
                        <th style="width:35%;"><?php _e( 'Item', 'munro-event-rental' ); ?></th>
                        <th style="width:10%;"><?php _e( 'Qty', 'munro-event-rental' ); ?></th>
                        <th style="width:15%;"><?php _e( 'Unit Price', 'munro-event-rental' ); ?></th>
                        <th style="width:10%;"><?php _e( 'Discount %', 'munro-event-rental' ); ?></th>
                        <th style="width:15%;"><?php _e( 'Line Total', 'munro-event-rental' ); ?></th>
                        <th style="width:15%;"><?php _e( 'Actions', 'munro-event-rental' ); ?></th>
                    </tr>
                </thead>
                <tbody id="mer-items-body">
                    <?php if ( $items ) : foreach ( $items as $idx => $item ) :
                        $line_total = ( $item->quantity * $item->unit_price ) * ( 1 - $item->discount / 100 );
                    ?>
                    <tr class="mer-line-item" data-index="<?php echo $idx; ?>">
                        <td>
                            <select name="mer_items[<?php echo $idx; ?>][inventory_id]" class="mer-item-select">
                                <option value=""><?php _e( '— Select —', 'munro-event-rental' ); ?></option>
                                <?php foreach ( $inventory as $inv ) : ?>
                                    <option value="<?php echo $inv->ID; ?>" data-price="<?php echo esc_attr( get_post_meta( $inv->ID, '_mer_rental_price', true ) ); ?>" <?php selected( $item->inventory_id, $inv->ID ); ?>><?php echo esc_html( $inv->post_title ); ?></option>
                                <?php endforeach; ?>
                            </select>
                        </td>
                        <td><input type="number" name="mer_items[<?php echo $idx; ?>][quantity]" value="<?php echo esc_attr( $item->quantity ); ?>" min="1" class="mer-item-qty" /></td>
                        <td><input type="number" name="mer_items[<?php echo $idx; ?>][unit_price]" value="<?php echo esc_attr( $item->unit_price ); ?>" step="0.01" class="mer-item-price" /></td>
                        <td><input type="number" name="mer_items[<?php echo $idx; ?>][discount]" value="<?php echo esc_attr( $item->discount ); ?>" step="0.01" min="0" max="100" class="mer-item-discount" /></td>
                        <td class="mer-line-total">$<?php echo number_format( $line_total, 2 ); ?></td>
                        <td><button type="button" class="button mer-remove-item"><?php _e( 'Remove', 'munro-event-rental' ); ?></button></td>
                    </tr>
                    <?php endforeach; endif; ?>
                </tbody>
            </table>
            <p><button type="button" class="button button-secondary" id="mer-add-item"><?php _e( '+ Add Line Item', 'munro-event-rental' ); ?></button></p>
            <script type="text/html" id="tmpl-mer-line-item">
                <tr class="mer-line-item" data-index="{{data.index}}">
                    <td>
                        <select name="mer_items[{{data.index}}][inventory_id]" class="mer-item-select">
                            <option value=""><?php _e( '— Select —', 'munro-event-rental' ); ?></option>
                            <?php foreach ( $inventory as $inv ) : ?>
                                <option value="<?php echo $inv->ID; ?>" data-price="<?php echo esc_attr( get_post_meta( $inv->ID, '_mer_rental_price', true ) ); ?>"><?php echo esc_html( $inv->post_title ); ?></option>
                            <?php endforeach; ?>
                        </select>
                    </td>
                    <td><input type="number" name="mer_items[{{data.index}}][quantity]" value="1" min="1" class="mer-item-qty" /></td>
                    <td><input type="number" name="mer_items[{{data.index}}][unit_price]" value="0" step="0.01" class="mer-item-price" /></td>
                    <td><input type="number" name="mer_items[{{data.index}}][discount]" value="0" step="0.01" min="0" max="100" class="mer-item-discount" /></td>
                    <td class="mer-line-total">$0.00</td>
                    <td><button type="button" class="button mer-remove-item"><?php _e( 'Remove', 'munro-event-rental' ); ?></button></td>
                </tr>
            </script>
        </div>
        <?php
    }

    public static function render_proposal_totals( $post ) {
        $subtotal = get_post_meta( $post->ID, '_mer_subtotal', true ) ?: '0';
        $tax      = get_post_meta( $post->ID, '_mer_tax_amount', true ) ?: '0';
        $discount = get_post_meta( $post->ID, '_mer_discount_amount', true ) ?: '0';
        $total    = get_post_meta( $post->ID, '_mer_total', true ) ?: '0';
        $paid     = get_post_meta( $post->ID, '_mer_paid_amount', true ) ?: '0';
        $balance  = (float) $total - (float) $paid;
        ?>
        <div class="mer-totals-box">
            <div class="mer-total-row">
                <span><?php _e( 'Subtotal:', 'munro-event-rental' ); ?></span>
                <strong id="mer-subtotal">$<?php echo number_format( (float) $subtotal, 2 ); ?></strong>
            </div>
            <div class="mer-total-row">
                <span><?php _e( 'Discount:', 'munro-event-rental' ); ?></span>
                <span id="mer-discount-total" style="color:#ef4444;">-$<?php echo number_format( (float) $discount, 2 ); ?></span>
            </div>
            <div class="mer-total-row">
                <span><?php _e( 'Tax:', 'munro-event-rental' ); ?></span>
                <span id="mer-tax-total">$<?php echo number_format( (float) $tax, 2 ); ?></span>
            </div>
            <div class="mer-total-row mer-total-grand">
                <span><?php _e( 'Total:', 'munro-event-rental' ); ?></span>
                <strong id="mer-grand-total">$<?php echo number_format( (float) $total, 2 ); ?></strong>
            </div>
            <hr />
            <div class="mer-total-row" style="color:#22c55e;">
                <span><?php _e( 'Paid:', 'munro-event-rental' ); ?></span>
                <span>$<?php echo number_format( (float) $paid, 2 ); ?></span>
            </div>
            <div class="mer-total-row" style="color:<?php echo $balance > 0 ? '#ef4444' : '#22c55e'; ?>;">
                <span><?php _e( 'Balance:', 'munro-event-rental' ); ?></span>
                <strong>$<?php echo number_format( $balance, 2 ); ?></strong>
            </div>
        </div>
        <?php
    }

    public static function save_proposal_meta( $post_id ) {
        if ( ! isset( $_POST['mer_proposal_nonce_field'] ) || ! wp_verify_nonce( $_POST['mer_proposal_nonce_field'], 'mer_proposal_nonce' ) ) return;
        if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) return;
        if ( get_post_type( $post_id ) !== 'mer_proposal' ) return;

        // Save proposal fields
        $fields = array(
            'mer_prop_client_id'  => '_mer_client_id',
            'mer_prop_event_id'   => '_mer_event_id',
            'mer_proposal_status' => '_mer_proposal_status',
            'mer_valid_until'     => '_mer_valid_until',
            'mer_tax_rate'        => '_mer_tax_rate',
            'mer_discount_pct'    => '_mer_discount_pct',
            'mer_proposal_notes'  => '_mer_proposal_notes',
            'mer_terms'           => '_mer_terms',
        );

        foreach ( $fields as $field => $meta_key ) {
            if ( isset( $_POST[ $field ] ) ) {
                update_post_meta( $post_id, $meta_key, sanitize_text_field( $_POST[ $field ] ) );
            }
        }

        // Save line items
        global $wpdb;
        $table = $wpdb->prefix . 'mer_proposal_items';
        $wpdb->delete( $table, array( 'proposal_id' => $post_id ) );

        $subtotal = 0;
        if ( ! empty( $_POST['mer_items'] ) && is_array( $_POST['mer_items'] ) ) {
            $sort = 0;
            foreach ( $_POST['mer_items'] as $item ) {
                $inv_id   = intval( $item['inventory_id'] ?? 0 );
                $qty      = max( 1, intval( $item['quantity'] ?? 1 ) );
                $price    = floatval( $item['unit_price'] ?? 0 );
                $disc     = floatval( $item['discount'] ?? 0 );

                if ( ! $inv_id ) continue;

                $line_total = ( $qty * $price ) * ( 1 - $disc / 100 );
                $subtotal  += $line_total;

                $wpdb->insert( $table, array(
                    'proposal_id'  => $post_id,
                    'inventory_id' => $inv_id,
                    'quantity'     => $qty,
                    'unit_price'   => $price,
                    'discount'     => $disc,
                    'sort_order'   => $sort++,
                ) );
            }
        }

        $tax_rate     = floatval( get_post_meta( $post_id, '_mer_tax_rate', true ) );
        $discount_pct = floatval( get_post_meta( $post_id, '_mer_discount_pct', true ) );
        $discount_amt = $subtotal * ( $discount_pct / 100 );
        $taxable      = $subtotal - $discount_amt;
        $tax_amount   = $taxable * ( $tax_rate / 100 );
        $total        = $taxable + $tax_amount;

        update_post_meta( $post_id, '_mer_subtotal', $subtotal );
        update_post_meta( $post_id, '_mer_discount_amount', $discount_amt );
        update_post_meta( $post_id, '_mer_tax_amount', $tax_amount );
        update_post_meta( $post_id, '_mer_total', $total );
    }
}
