const http = require('node:http');
const { randomUUID } = require('node:crypto');
const { once } = require('node:events');
const { member } = require('../cypress/fixtures/accounts.json');

const product = { name: 'Notebook', cents: 1250 };
const money = cents => (cents / 100).toFixed(2) + ' USD';

function page(title, content) {
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>${title}</title>
    <nav><a href="/">Catalogue</a> | <a data-cy="account-link" href="/account">Account</a>
    | <a data-cy="cart-link" href="/cart">Cart</a></nav>
    <main><h1>${title}</h1>${content}</main></html>`;
}

function accountPage(email, error = '') {
  if (email) {
    return page('My account', `<p data-cy="member-email">${email}</p>
      <form method="post" action="/logout"><button data-cy="logout">Log out</button></form>`);
  }
  const forms = [['login', 'Log in'], ['register', 'Register']].map(([action, label]) =>
    `<form data-cy="${action}" method="post" action="/${action}" novalidate>
       <h2>${label}</h2><label>Email <input name="email" type="email"></label>
       <label>Password <input name="password" type="password"></label><button>${label}</button>
     </form>`);
  return page('Account', (error ? `<p role="alert">${error}</p>` : '') + forms.join(''));
}

function cartPage(quantity) {
  if (!quantity) return page('Cart', '<p data-cy="empty">Your cart is empty.</p><p data-cy="total">0.00 USD</p>');
  return page('Cart', `<section data-cy="cart-line">
    <h2 data-cy="product-name">${product.name}</h2><p data-cy="unit-price">${money(product.cents)}</p>
    <form method="post" action="/cart/update"><label>Quantity
      <input data-cy="quantity" name="quantity" type="number" min="1" max="99" value="${quantity}"></label>
      <button data-cy="update">Update</button></form>
    <p data-cy="line-total">${money(quantity * product.cents)}</p>
    <form method="post" action="/cart/remove"><button data-cy="remove">Remove</button></form></section>
    <p data-cy="total">${money(quantity * product.cents)}</p>`);
}

async function startShop() {
  const accounts = new Map();
  const visitors = new Map();
  function reset() {
    accounts.clear();
    accounts.set(member.email, member.password);
    visitors.clear();
    return null;
  }
  reset();

  const server = http.createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const origin = 'http://127.0.0.1:' + server.address().port;
    if (req.headers.host !== new URL(origin).host ||
        (req.headers.origin && req.headers.origin !== origin)) {
      res.writeHead(403).end();
      return;
    }
    const token = /(?:^|; )visitor=([\w-]+)/.exec(req.headers.cookie || '')?.[1];
    let visitor = visitors.get(token);
    if (!visitor) {
      const id = randomUUID();
      visitor = { email: null, quantity: 0 };
      visitors.set(id, visitor);
      res.setHeader('Set-Cookie', `visitor=${id}; HttpOnly; SameSite=Lax; Path=/`);
    }
    function html(body, status = 200) {
      res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' }).end(body);
    }
    function redirect(path) {
      res.writeHead(303, { Location: path }).end();
    }

    if (req.method === 'GET') {
      switch (req.url) {
        case '/':
          return html(page('Local shop simulator', `<h2>${product.name}</h2><p>${money(product.cents)}</p>
            <form method="post" action="/cart/add"><button data-cy="add-notebook">Add notebook</button></form>`));
        case '/account': return html(accountPage(visitor.email));
        case '/cart': return html(cartPage(visitor.quantity));
      }
    }
    if (req.method === 'POST') {
      let body = '';
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 4096) return res.writeHead(413).end();
      }
      const fields = new URLSearchParams(body);
      if (req.url === '/login' || req.url === '/register') {
        const email = (fields.get('email') || '').trim().toLowerCase();
        const password = fields.get('password');
        if (!email) return html(accountPage(null, 'Enter an email.'), 400);
        if (!password) return html(accountPage(null, 'Enter a password.'), 400);
        if (req.url === '/register') {
          if (!/^[a-z0-9._+-]+@example\.test$/.test(email)) {
            return html(accountPage(null, 'Use an example.test address.'), 400);
          }
          if (accounts.has(email)) return html(accountPage(null, 'Email already registered.'), 409);
          accounts.set(email, password);
        } else if (accounts.get(email) !== password) {
          return html(accountPage(null, 'Invalid credentials.'), 401);
        }
        visitor.email = email;
        return redirect('/account');
      }
      switch (req.url) {
        case '/logout':
          visitor.email = null;
          return redirect('/account');
        case '/cart/add':
          visitor.quantity = Math.min(99, visitor.quantity + 1);
          return redirect('/cart');
        case '/cart/update': {
          const quantity = Number(fields.get('quantity'));
          if (!visitor.quantity || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
            return res.writeHead(400).end();
          }
          visitor.quantity = quantity;
          return redirect('/cart');
        }
        case '/cart/remove':
          visitor.quantity = 0;
          return redirect('/cart');
      }
    }
    res.writeHead(404).end();
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return { url: 'http://127.0.0.1:' + server.address().port, reset, close: () => server.close() };
}

module.exports = { startShop };
