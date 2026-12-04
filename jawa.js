'use strict';

// Product catalogue: edit names, prices, categories and image URLs here.
const products = [
  {id:1,name:'Stylish T-Shirt',price:1500,category:'Fashion',image:'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=700&auto=format&fit=crop'},
  {id:2,name:'Smart Watch',price:5000,category:'Electronics',image:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700&auto=format&fit=crop'},
  {id:3,name:'Running Shoes',price:3500,category:'Shoes',image:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700&auto=format&fit=crop'},
  {id:4,name:'Headphones',price:4500,category:'Electronics',image:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&auto=format&fit=crop'},
  {id:5,name:'Backpack',price:2500,category:'Accessories',image:'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700&auto=format&fit=crop'},
  {id:6,name:'Sunglasses',price:1800,category:'Accessories',image:'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=700&auto=format&fit=crop'},
  {id:7,name:'Casual Shirt',price:2200,category:'Fashion',image:'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=700&auto=format&fit=crop'},
  {id:8,name:'Sneakers',price:4000,category:'Shoes',image:'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=700&auto=format&fit=crop'}
];

const money = amount => `Rs. ${Number(amount).toLocaleString('en-PK')}`;
const productList = document.getElementById('product-list');
const searchInput = document.getElementById('search');
const sortSelect = document.getElementById('sort');
const cartCount = document.getElementById('cart-count');
const cartDrawer = document.getElementById('cart-drawer');
const cartOverlay = document.getElementById('cart-overlay');
const cartItems = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const toast = document.getElementById('toast');
let activeCategory = 'All';
let cart = loadCart();
let toastTimer;

function loadCart(){
  try {
    const saved = JSON.parse(localStorage.getItem('shopping-center-cart') || '[]');
    return Array.isArray(saved) ? saved.filter(item => products.some(p => p.id === item.id) && Number(item.quantity) > 0) : [];
  } catch { return []; }
}
function saveCart(){
  try { localStorage.setItem('shopping-center-cart', JSON.stringify(cart)); }
  catch { showToast('Cart could not be saved in this browser.'); }
}
function showToast(message){
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}
function getVisibleProducts(){
  const term = searchInput.value.trim().toLowerCase();
  let visible = products.filter(product =>
    (activeCategory === 'All' || product.category === activeCategory) &&
    (product.name.toLowerCase().includes(term) || product.category.toLowerCase().includes(term))
  );
  const sort = sortSelect.value;
  if(sort === 'low') visible.sort((a,b) => a.price-b.price);
  if(sort === 'high') visible.sort((a,b) => b.price-a.price);
  if(sort === 'name') visible.sort((a,b) => a.name.localeCompare(b.name));
  return visible;
}
function renderProducts(){
  const visible = getVisibleProducts();
  document.getElementById('product-count').textContent = `${visible.length} product${visible.length === 1 ? '' : 's'}`;
  if(!visible.length){
    productList.innerHTML = '<p class="empty-results">No products found. Try another search.</p>';
    return;
  }
  productList.innerHTML = visible.map(product => `
    <article class="product-card">
      <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy">
      <div class="product-info"><span class="product-category">${product.category}</span><h3>${product.name}</h3>
        <div class="product-bottom"><span class="price">${money(product.price)}</span><button class="add-btn" data-add="${product.id}" type="button">＋ Add</button></div>
      </div>
    </article>`).join('');
}
function addToCart(id){
  const existing = cart.find(item => item.id === id);
  if(existing) existing.quantity += 1;
  else cart.push({id,quantity:1});
  saveCart();renderCart();showToast(`${products.find(p => p.id === id).name} added to cart`);
}
function changeQuantity(id,delta){
  const item = cart.find(item => item.id === id);
  if(!item) return;
  item.quantity += delta;
  if(item.quantity <= 0) cart = cart.filter(item => item.id !== id);
  saveCart();renderCart();
}
function removeFromCart(id){
  cart = cart.filter(item => item.id !== id);
  saveCart();renderCart();showToast('Product removed from cart');
}
function cartSubtotal(){return cart.reduce((sum,item)=>{const product=products.find(p=>p.id===item.id);return sum+(product ? product.price*item.quantity : 0);},0);}
function renderCart(){
  const count = cart.reduce((sum,item)=>sum+item.quantity,0);
  cartCount.textContent = count;
  cartTotal.textContent = money(cartSubtotal());
  document.getElementById('checkout-total').textContent = money(cartSubtotal());
  if(!cart.length){cartItems.innerHTML='<div class="empty-results">Your cart is empty.<br>Find something you love!</div>';return;}
  cartItems.innerHTML = cart.map(item=>{
    const product=products.find(p=>p.id===item.id);
    return `<div class="cart-item"><img src="${product.image}" alt="${product.name}"><div><h3>${product.name}</h3><p class="item-price">${money(product.price)} each</p><div class="quantity-controls"><button type="button" data-minus="${product.id}" aria-label="Decrease ${product.name} quantity">−</button><span>${item.quantity}</span><button type="button" data-plus="${product.id}" aria-label="Increase ${product.name} quantity">＋</button></div><button class="remove-btn" type="button" data-remove="${product.id}">Remove</button></div><strong>${money(product.price*item.quantity)}</strong></div>`;
  }).join('');
}
function openCart(){cartDrawer.classList.add('open');cartDrawer.setAttribute('aria-hidden','false');cartOverlay.hidden=false;document.body.style.overflow='hidden';}
function closeCart(){cartDrawer.classList.remove('open');cartDrawer.setAttribute('aria-hidden','true');cartOverlay.hidden=true;document.body.style.overflow='';}

document.getElementById('category-list').addEventListener('click',event=>{
  const button=event.target.closest('[data-category]');if(!button)return;
  activeCategory=button.dataset.category;
  document.querySelectorAll('.category-btn').forEach(btn=>btn.classList.toggle('active',btn===button));
  renderProducts();
});
searchInput.addEventListener('input',renderProducts);
sortSelect.addEventListener('change',renderProducts);
productList.addEventListener('click',event=>{const button=event.target.closest('[data-add]');if(button)addToCart(Number(button.dataset.add));});
cartItems.addEventListener('click',event=>{
  const minus=event.target.closest('[data-minus]'),plus=event.target.closest('[data-plus]'),remove=event.target.closest('[data-remove]');
  if(minus)changeQuantity(Number(minus.dataset.minus),-1);
  if(plus)changeQuantity(Number(plus.dataset.plus),1);
  if(remove)removeFromCart(Number(remove.dataset.remove));
});
document.getElementById('cart-toggle').addEventListener('click',openCart);
document.getElementById('close-cart').addEventListener('click',closeCart);
document.getElementById('continue-shopping').addEventListener('click',closeCart);
cartOverlay.addEventListener('click',closeCart);
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeCart();});
document.getElementById('checkout-open').addEventListener('click',()=>{
  if(!cart.length){showToast('Your cart is empty');return;}
  closeCart();document.getElementById('checkout-dialog').showModal();
});
document.getElementById('close-checkout').addEventListener('click',()=>document.getElementById('checkout-dialog').close());
document.getElementById('checkout-form').addEventListener('submit',event=>{
  event.preventDefault();
  if(!cart.length){document.getElementById('checkout-dialog').close();showToast('Your cart is empty');return;}
  const formData=new FormData(event.currentTarget);
  const customer=formData.get('name');
  const orderTotal=money(cartSubtotal());
  cart=[];saveCart();renderCart();event.currentTarget.reset();document.getElementById('checkout-dialog').close();
  showToast(`Thank you, ${customer}! Demo order placed: ${orderTotal}`);
});
document.getElementById('year').textContent=new Date().getFullYear();
renderProducts();renderCart();
