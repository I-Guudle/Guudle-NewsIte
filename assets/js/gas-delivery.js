(function () {
  'use strict';

  var KEY = 'guudle-gas-demo-v1';
  var VENDORS = [
    { id: 'westlands', name: 'Westlands Gas Hub', area: 'Westlands', km: 1.2, rating: 4.8, eta: '18 min' },
    { id: 'kilimani', name: 'Kilimani Cylinder Point', area: 'Kilimani', km: 2.4, rating: 4.6, eta: '24 min' },
    { id: 'parklands', name: 'Parklands Energy', area: 'Parklands', km: 3.1, rating: 4.9, eta: '31 min' }
  ];
  var PRODUCTS = [
    { id: 'refill-6', name: '6kg refill', detail: 'Exchange an empty 6kg cylinder', price: 1150 },
    { id: 'refill-13', name: '13kg refill', detail: 'Household refill, delivered upright', price: 2450 },
    { id: 'new-13', name: '13kg cylinder + gas', detail: 'New cylinder with a full fill', price: 6800 },
    { id: 'commercial-50', name: '50kg commercial', detail: 'For kitchens and small businesses', price: 11200 }
  ];
  var FLOW = ['placed', 'accepted', 'pickup', 'enroute', 'delivered'];
  var LABELS = {
    placed: 'New order',
    accepted: 'Accepted',
    pickup: 'Rider pickup',
    enroute: 'On the way',
    delivered: 'Delivered',
    declined: 'Declined'
  };

  var root = document.getElementById('gas-app');
  var state = load();

  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved && saved.cart && saved.orders) return saved;
    } catch (err) { /* start fresh */ }
    return seed();
  }

  function seed() {
    return {
      role: 'customer',
      vendorId: 'westlands',
      cart: [],
      orders: [],
      notice: '',
      customer: { name: 'Amina Hassan', phone: '0712 000 000', address: 'Ring Road, Westlands', pay: 'mpesa' }
    };
  }

  function save() {
    localStorage.setItem(KEY, JSON.stringify(state));
  }

  function money(n) {
    return 'KES ' + Number(n).toLocaleString('en-KE');
  }

  function vendorById(id) {
    return VENDORS.filter(function (v) { return v.id === id; })[0];
  }

  function productById(id) {
    return PRODUCTS.filter(function (p) { return p.id === id; })[0];
  }

  function cartTotal() {
    return state.cart.reduce(function (sum, line) {
      return sum + line.price * line.qty;
    }, 0);
  }

  function render() {
    var vendor = vendorById(state.vendorId);
    root.innerHTML = shell(vendor) + view(vendor);
    bind();
  }

  function shell() {
    return '' +
      '<div class="gas-shell">' +
        '<header class="gas-top">' +
          '<a class="brand" href="../case-studies/beba-gas.html">' +
            '<span class="brand-mark">BG</span>' +
            '<span>Beba Gas<small>Multi-vendor cooking gas delivery · demo</small></span>' +
          '</a>' +
          '<div class="roles" role="tablist" aria-label="App role">' +
            roleBtn('customer', 'Customer') +
            roleBtn('vendor', 'Vendor') +
            roleBtn('rider', 'Rider') +
          '</div>' +
        '</header>';
  }

  function roleBtn(id, label) {
    return '<button type="button" role="tab" data-role="' + id + '" aria-selected="' + (state.role === id) + '" class="' + (state.role === id ? 'is-on' : '') + '">' + label + '</button>';
  }

  function view(vendor) {
    var body = state.role === 'vendor' ? vendorView() : state.role === 'rider' ? riderView() : customerView(vendor);
    return body + (state.notice ? '<p class="toast" role="status">' + esc(state.notice) + '</p>' : '') + '</div>';
  }

  function customerView(vendor) {
    return '' +
      '<section class="hero">' +
        '<div><h1>Cooking gas from a vendor near you.</h1><p>Choose a supplier, add a cylinder, and follow the same order as the vendor and rider.</p></div>' +
        '<div class="hero-row"><span class="status">' + esc(vendor.area) + ' · ' + vendor.km + ' km</span><span class="status">About ' + esc(vendor.eta) + '</span></div>' +
      '</section>' +
      '<div class="layout">' +
        '<div>' +
          '<section class="panel"><h2>Nearby vendors</h2><div class="vendors">' + VENDORS.map(vendorCard).join('') + '</div></section>' +
          '<section class="panel" style="margin-top:18px"><h2>Cylinders from ' + esc(vendor.name) + '</h2><div class="products">' + PRODUCTS.map(productCard).join('') + '</div></section>' +
        '</div>' +
        '<aside class="panel"><h2>Your order</h2>' + cartHtml() + checkoutHtml() + '</aside>' +
      '</div>' +
      ordersPanel('Your deliveries', state.orders);
  }

  function vendorCard(v) {
    return '<button type="button" class="vendor' + (v.id === state.vendorId ? ' is-on' : '') + '" data-vendor="' + v.id + '">' +
      '<strong>' + esc(v.name) + '</strong><span class="meta">' + v.km + ' km · ' + v.rating + ' rating · ' + esc(v.eta) + '</span></button>';
  }

  function productCard(p) {
    return '<article class="product"><strong>' + esc(p.name) + '</strong><span class="meta">' + esc(p.detail) + '</span><span class="price">' + money(p.price) + '</span>' +
      '<button type="button" class="btn" data-add="' + p.id + '">Add</button></article>';
  }

  function cartHtml() {
    if (!state.cart.length) return '<p class="empty">Your basket is empty.</p>';
    return state.cart.map(function (line) {
      return '<div class="cart-line"><strong>' + esc(line.name) + '</strong><span class="meta">' + line.qty + ' × ' + money(line.price) + '</span>' +
        '<button type="button" class="btn-ghost" data-remove="' + line.id + '">Remove</button></div>';
    }).join('') + '<div class="total"><span>Total</span><span>' + money(cartTotal()) + '</span></div>';
  }

  function checkoutHtml() {
    var c = state.customer;
    return '<form class="form-grid" id="gas-checkout">' +
      field('name', 'Name', c.name) +
      field('phone', 'Phone', c.phone) +
      field('address', 'Delivery address', c.address) +
      '<label>Payment<select name="pay"><option value="mpesa"' + sel(c.pay, 'mpesa') + '>M-Pesa</option><option value="card"' + sel(c.pay, 'card') + '>Card</option><option value="cash"' + sel(c.pay, 'cash') + '>Cash on delivery</option></select></label>' +
      '<button class="btn" type="submit"' + (state.cart.length ? '' : ' disabled') + '>Place order</button>' +
      '<p class="note">This demonstration keeps the order in your browser. It does not charge a card or send a rider.</p></form>';
  }

  function field(name, label, value) {
    return '<label>' + label + '<input name="' + name + '" value="' + esc(value) + '" required></label>';
  }

  function sel(current, value) {
    return current === value ? ' selected' : '';
  }

  function vendorView() {
    var mine = state.orders.filter(function (o) { return o.vendorId === state.vendorId; });
    return '<section class="panel"><h2>' + esc(vendorById(state.vendorId).name) + '</h2><p class="meta">Accept a new order to release it to the rider.</p></section>' +
      '<section class="panel" style="margin-top:18px"><h2>Incoming orders</h2><div class="orders">' + (mine.length ? mine.map(vendorOrder).join('') : '<p class="empty">No orders for this vendor yet. Place one as a customer.</p>') + '</div></section>';
  }

  function vendorOrder(order) {
    var actions = order.status === 'placed'
      ? '<div class="btn-row"><button type="button" class="btn" data-status="' + order.id + '" data-next="accepted">Accept</button><button type="button" class="btn-ghost" data-status="' + order.id + '" data-next="declined">Decline</button></div>'
      : '';
    return orderCard(order) + actions + '</article>';
  }

  function riderView() {
    var jobs = state.orders.filter(function (o) { return o.status !== 'placed' && o.status !== 'declined' && o.status !== 'delivered'; });
    var done = state.orders.filter(function (o) { return o.status === 'delivered'; });
    return '<section class="panel"><h2>Active route</h2><div class="map" aria-hidden="true"><svg viewBox="0 0 640 180" role="img"><line x1="90" y1="58" x2="520" y2="128"/><circle class="rider" cx="210" cy="78" r="8"/><circle class="drop" cx="520" cy="128" r="8"/></svg></div><p class="meta">The amber pin is the rider. The navy pin is the drop-off. Move the job forward when each stop is done.</p></section>' +
      '<section class="panel" style="margin-top:18px"><h2>Assigned jobs</h2><div class="orders">' + (jobs.length ? jobs.map(riderOrder).join('') : '<p class="empty">No accepted jobs. A vendor has to accept an order first.</p>') + '</div></section>' +
      (done.length ? '<section class="panel" style="margin-top:18px"><h2>Completed</h2><div class="orders">' + done.map(function (o) { return orderCard(o) + '</article>'; }).join('') + '</div></section>' : '');
  }

  function riderOrder(order) {
    var next = order.status === 'accepted' ? 'pickup' : order.status === 'pickup' ? 'enroute' : order.status === 'enroute' ? 'delivered' : '';
    var label = next === 'pickup' ? 'Mark picked up' : next === 'enroute' ? 'Start delivery' : 'Mark delivered';
    var action = next ? '<button type="button" class="btn" data-status="' + order.id + '" data-next="' + next + '">' + label + '</button>' : '';
    return orderCard(order) + action + '</article>';
  }

  function ordersPanel(title, orders) {
    if (!orders.length) return '';
    return '<section class="panel" style="margin-top:18px"><h2>' + title + '</h2><div class="orders">' + orders.map(function (o) { return orderCard(o) + '</article>'; }).join('') + '</div>' +
      '<button type="button" class="btn-ghost" id="gas-reset" style="margin-top:12px">Reset demonstration</button></section>';
  }

  function orderCard(order) {
    var vendor = vendorById(order.vendorId);
    return '<article class="order"><div class="btn-row"><strong>' + esc(order.id) + '</strong><span class="status ' + (order.status === 'delivered' ? 'ok' : 'warn') + '">' + LABELS[order.status] + '</span></div>' +
      '<span class="meta">' + esc(vendor.name) + ' → ' + esc(order.customer.address) + '</span>' +
      '<span class="meta">' + order.items.map(function (line) { return line.qty + ' × ' + line.name; }).join(', ') + ' · ' + money(order.total) + '</span>' +
      steps(order.status);
  }

  function steps(status) {
    if (status === 'declined') return '';
    return '<div class="steps">' + FLOW.map(function (step) {
      var on = FLOW.indexOf(step) <= FLOW.indexOf(status);
      return '<span class="' + (on ? 'is-on' : '') + '">' + LABELS[step] + '</span>';
    }).join('') + '</div>';
  }

  function bind() {
    root.querySelectorAll('[data-role]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.role = btn.getAttribute('data-role');
        state.notice = '';
        save();
        render();
      });
    });
    root.querySelectorAll('[data-vendor]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.vendorId = btn.getAttribute('data-vendor');
        state.notice = 'Ordering from ' + vendorById(state.vendorId).name + '.';
        save();
        render();
      });
    });
    root.querySelectorAll('[data-add]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var product = productById(btn.getAttribute('data-add'));
        var line = state.cart.filter(function (item) { return item.id === product.id; })[0];
        if (line) line.qty += 1;
        else state.cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
        state.notice = product.name + ' added.';
        save();
        render();
      });
    });
    root.querySelectorAll('[data-remove]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.cart = state.cart.filter(function (item) { return item.id !== btn.getAttribute('data-remove'); });
        save();
        render();
      });
    });
    var form = document.getElementById('gas-checkout');
    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var data = new FormData(form);
        state.customer = {
          name: String(data.get('name') || ''),
          phone: String(data.get('phone') || ''),
          address: String(data.get('address') || ''),
          pay: String(data.get('pay') || 'mpesa')
        };
        var order = {
          id: 'BG-' + String(state.orders.length + 1042),
          vendorId: state.vendorId,
          items: state.cart.map(function (line) { return { id: line.id, name: line.name, qty: line.qty, price: line.price }; }),
          total: cartTotal(),
          customer: state.customer,
          status: 'placed'
        };
        state.orders.unshift(order);
        state.cart = [];
        state.notice = order.id + ' sent to ' + vendorById(order.vendorId).name + '. Open Vendor to accept it.';
        save();
        render();
      });
    }
    root.querySelectorAll('[data-status]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var order = state.orders.filter(function (item) { return item.id === btn.getAttribute('data-status'); })[0];
        if (!order) return;
        order.status = btn.getAttribute('data-next');
        state.notice = order.id + ' is now ' + LABELS[order.status].toLowerCase() + '.';
        save();
        render();
      });
    });
    var reset = document.getElementById('gas-reset');
    if (reset) {
      reset.addEventListener('click', function () {
        state = seed();
        save();
        render();
      });
    }
  }

  function esc(value) {
    return String(value || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  render();
})();
