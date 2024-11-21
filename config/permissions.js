const rolePermissions = {
  quotes: {
    admin: {
      quote_created: ['assign_purchaser', 'cancel_quote'],
      admin_review: ['approve_quote', 'reject_quote'],
      final_admin_approval: ['final_approve', 'reject_back_to_sales'],
    },
    purchases: {
      quote_created: ['claim_quote'],
      purchaser_review: ['input_data', 'submit_for_approval'],
    },
    sales: {
      sales_review: ['update_price', 'submit_to_admin'],
    },
  },
  orders: {
    purchases: {
      order_pending: ['modify_order', 'submit_for_review'],
      order_review: ['finalize_order'],
      in_production: ['track_production'],
      ready_to_ship: ['track_shipping'],
      shipped: ['confirm_delivery'],
    },
    admin: {
      order_review: ['approve_order', 'request_changes'],
      manufacturer_confirmation: ['review_manufacturer_status'],
      completed: ['archive_order'],
      cancelled: ['reopen_order'],
    },
    manufacturer: {
      manufacturer_confirmation: ['confirm_order'],
      in_production: ['update_production_status'],
      ready_to_ship: ['notify_ready_to_ship'],
    },
  },
};

module.exports = rolePermissions;
