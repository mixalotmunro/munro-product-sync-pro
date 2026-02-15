(function($) {
    'use strict';

    // ── Line Items Manager ────────────────────────────────
    var MER_LineItems = {
        init: function() {
            this.bindEvents();
            this.recalculate();
        },

        bindEvents: function() {
            $('#mer-add-item').on('click', this.addItem);
            $(document).on('click', '.mer-remove-item', this.removeItem);
            $(document).on('change', '.mer-item-select', this.onItemSelect);
            $(document).on('input', '.mer-item-qty, .mer-item-price, .mer-item-discount', this.recalculate);
            $(document).on('input', '#mer_tax_rate, #mer_discount_pct', this.recalculate);
        },

        addItem: function() {
            var index = $('#mer-items-body tr').length;
            var template = $('#tmpl-mer-line-item').html();
            template = template.replace(/\{\{data\.index\}\}/g, index);
            $('#mer-items-body').append(template);
        },

        removeItem: function() {
            $(this).closest('tr').remove();
            MER_LineItems.reindex();
            MER_LineItems.recalculate();
        },

        onItemSelect: function() {
            var $row = $(this).closest('tr');
            var $option = $(this).find(':selected');
            var price = $option.data('price') || 0;
            $row.find('.mer-item-price').val(parseFloat(price).toFixed(2));
            MER_LineItems.recalculate();
        },

        reindex: function() {
            $('#mer-items-body tr').each(function(i) {
                $(this).attr('data-index', i);
                $(this).find('select, input').each(function() {
                    var name = $(this).attr('name');
                    if (name) {
                        $(this).attr('name', name.replace(/mer_items\[\d+\]/, 'mer_items[' + i + ']'));
                    }
                });
            });
        },

        recalculate: function() {
            var subtotal = 0;

            $('#mer-items-body tr').each(function() {
                var qty = parseFloat($(this).find('.mer-item-qty').val()) || 0;
                var price = parseFloat($(this).find('.mer-item-price').val()) || 0;
                var disc = parseFloat($(this).find('.mer-item-discount').val()) || 0;
                var lineTotal = (qty * price) * (1 - disc / 100);
                $(this).find('.mer-line-total').text('$' + lineTotal.toFixed(2));
                subtotal += lineTotal;
            });

            var discountPct = parseFloat($('#mer_discount_pct').val()) || 0;
            var taxRate = parseFloat($('#mer_tax_rate').val()) || 0;

            var discountAmt = subtotal * (discountPct / 100);
            var taxable = subtotal - discountAmt;
            var taxAmt = taxable * (taxRate / 100);
            var grandTotal = taxable + taxAmt;

            $('#mer-subtotal').text('$' + subtotal.toFixed(2));
            $('#mer-discount-total').text('-$' + discountAmt.toFixed(2));
            $('#mer-tax-total').text('$' + taxAmt.toFixed(2));
            $('#mer-grand-total').text('$' + grandTotal.toFixed(2));
        }
    };

    // ── Availability Check ────────────────────────────────
    var MER_Availability = {
        init: function() {
            if ($('#mer_event_start').length && $('#mer_event_end').length) {
                // Could add inline availability checking here
            }
        }
    };

    // ── Init ──────────────────────────────────────────────
    $(document).ready(function() {
        // Init line items if on proposal page
        if ($('#mer-line-items').length) {
            MER_LineItems.init();
        }

        // Init availability
        MER_Availability.init();

        // Make date inputs work with jQuery UI datepicker as fallback
        if (!Modernizr || !Modernizr.inputtypes || !Modernizr.inputtypes.date) {
            $('input[type="date"]').datepicker({
                dateFormat: 'yy-mm-dd'
            });
        }
    });

})(jQuery);
