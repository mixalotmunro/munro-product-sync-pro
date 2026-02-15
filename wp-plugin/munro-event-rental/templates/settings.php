<?php
if ( ! defined( 'ABSPATH' ) ) exit;

// Handle save
if ( isset( $_POST['mer_save_settings'] ) && wp_verify_nonce( $_POST['mer_settings_nonce'], 'mer_save_settings' ) ) {
    update_option( 'mer_company_name', sanitize_text_field( $_POST['mer_company_name'] ?? '' ) );
    update_option( 'mer_company_email', sanitize_email( $_POST['mer_company_email'] ?? '' ) );
    update_option( 'mer_company_phone', sanitize_text_field( $_POST['mer_company_phone'] ?? '' ) );
    update_option( 'mer_company_address', sanitize_textarea_field( $_POST['mer_company_address'] ?? '' ) );
    update_option( 'mer_default_tax_rate', floatval( $_POST['mer_default_tax_rate'] ?? 0 ) );
    update_option( 'mer_currency', sanitize_text_field( $_POST['mer_currency'] ?? 'USD' ) );
    update_option( 'mer_proposal_prefix', sanitize_text_field( $_POST['mer_proposal_prefix'] ?? 'PROP' ) );
    update_option( 'mer_default_terms', sanitize_textarea_field( $_POST['mer_default_terms'] ?? '' ) );
    update_option( 'mer_delivery_default', floatval( $_POST['mer_delivery_default'] ?? 0 ) );

    echo '<div class="notice notice-success is-dismissible"><p>' . __( 'Settings saved.', 'munro-event-rental' ) . '</p></div>';
}

$company_name  = get_option( 'mer_company_name', get_bloginfo( 'name' ) );
$company_email = get_option( 'mer_company_email', get_option( 'admin_email' ) );
$company_phone = get_option( 'mer_company_phone', '' );
$company_addr  = get_option( 'mer_company_address', '' );
$tax_rate      = get_option( 'mer_default_tax_rate', 0 );
$currency      = get_option( 'mer_currency', 'USD' );
$prefix        = get_option( 'mer_proposal_prefix', 'PROP' );
$terms         = get_option( 'mer_default_terms', '' );
$delivery      = get_option( 'mer_delivery_default', 0 );
?>

<div class="wrap mer-settings">
    <h1><?php _e( 'Settings', 'munro-event-rental' ); ?></h1>

    <form method="post" class="mer-settings-form">
        <?php wp_nonce_field( 'mer_save_settings', 'mer_settings_nonce' ); ?>

        <h2><?php _e( 'Company Information', 'munro-event-rental' ); ?></h2>

        <div class="mer-field">
            <label for="mer_company_name"><?php _e( 'Company Name', 'munro-event-rental' ); ?></label>
            <input type="text" id="mer_company_name" name="mer_company_name" value="<?php echo esc_attr( $company_name ); ?>" />
        </div>

        <div class="mer-field">
            <label for="mer_company_email"><?php _e( 'Email', 'munro-event-rental' ); ?></label>
            <input type="email" id="mer_company_email" name="mer_company_email" value="<?php echo esc_attr( $company_email ); ?>" />
        </div>

        <div class="mer-field">
            <label for="mer_company_phone"><?php _e( 'Phone', 'munro-event-rental' ); ?></label>
            <input type="text" id="mer_company_phone" name="mer_company_phone" value="<?php echo esc_attr( $company_phone ); ?>" />
        </div>

        <div class="mer-field">
            <label for="mer_company_address"><?php _e( 'Address', 'munro-event-rental' ); ?></label>
            <textarea id="mer_company_address" name="mer_company_address" rows="3"><?php echo esc_textarea( $company_addr ); ?></textarea>
        </div>

        <hr style="margin: 24px 0;" />

        <h2><?php _e( 'Defaults', 'munro-event-rental' ); ?></h2>

        <div class="mer-field">
            <label for="mer_default_tax_rate"><?php _e( 'Default Tax Rate (%)', 'munro-event-rental' ); ?></label>
            <input type="number" id="mer_default_tax_rate" name="mer_default_tax_rate" value="<?php echo esc_attr( $tax_rate ); ?>" step="0.01" min="0" max="100" style="max-width:120px;" />
        </div>

        <div class="mer-field">
            <label for="mer_currency"><?php _e( 'Currency', 'munro-event-rental' ); ?></label>
            <select id="mer_currency" name="mer_currency" style="max-width:200px;">
                <option value="USD" <?php selected( $currency, 'USD' ); ?>>USD ($)</option>
                <option value="EUR" <?php selected( $currency, 'EUR' ); ?>>EUR (&euro;)</option>
                <option value="GBP" <?php selected( $currency, 'GBP' ); ?>>GBP (&pound;)</option>
                <option value="CAD" <?php selected( $currency, 'CAD' ); ?>>CAD (C$)</option>
                <option value="AUD" <?php selected( $currency, 'AUD' ); ?>>AUD (A$)</option>
            </select>
        </div>

        <div class="mer-field">
            <label for="mer_proposal_prefix"><?php _e( 'Proposal Number Prefix', 'munro-event-rental' ); ?></label>
            <input type="text" id="mer_proposal_prefix" name="mer_proposal_prefix" value="<?php echo esc_attr( $prefix ); ?>" style="max-width:120px;" />
        </div>

        <div class="mer-field">
            <label for="mer_delivery_default"><?php _e( 'Default Delivery Fee ($)', 'munro-event-rental' ); ?></label>
            <input type="number" id="mer_delivery_default" name="mer_delivery_default" value="<?php echo esc_attr( $delivery ); ?>" step="0.01" min="0" style="max-width:150px;" />
        </div>

        <hr style="margin: 24px 0;" />

        <h2><?php _e( 'Default Terms & Conditions', 'munro-event-rental' ); ?></h2>

        <div class="mer-field">
            <label for="mer_default_terms"><?php _e( 'These will auto-fill on new proposals', 'munro-event-rental' ); ?></label>
            <textarea id="mer_default_terms" name="mer_default_terms" rows="6" style="max-width:100%;"><?php echo esc_textarea( $terms ); ?></textarea>
        </div>

        <p style="margin-top: 24px;">
            <input type="submit" name="mer_save_settings" class="button button-primary" value="<?php _e( 'Save Settings', 'munro-event-rental' ); ?>" />
        </p>
    </form>
</div>
