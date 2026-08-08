import {products} from "./products.js";
export const money = n => new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(n);
export const getParam = key => new URLSearchParams(location.search).get(key);
export function saveToStorage(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch(e){console.warn("Storage unavailable",e)}}
export function getFromStorage(key,fallback=[]){try{const raw=localStorage.getItem(key);return raw?JSON.parse(raw):fallback}catch(e){localStorage.removeItem(key);return fallback}}
export function removeFromStorage(key){localStorage.removeItem(key)}
export function getProduct(id){return products.find(p=>p.id===Number(id))}
export function imageSrc(p){return /^https?:\/\//i.test(p.image)?p.image:`images/products/${p.image}`}
export function toast(message){document.querySelector(".toast")?.remove();const el=document.createElement("div");el.className="toast";el.textContent=message;document.body.appendChild(el);setTimeout(()=>el.remove(),2400)}
export function cartCount(){return getFromStorage("nova_cart",[]).reduce((a,i)=>a+i.qty,0)}
export function wishCount(){return getFromStorage("nova_wishlist",[]).length}
export function isWished(id){return getFromStorage("nova_wishlist",[]).includes(Number(id))}
export function toggleWishlist(id){let list=getFromStorage("nova_wishlist",[]);id=Number(id);list=list.includes(id)?list.filter(x=>x!==id):[...list,id];saveToStorage("nova_wishlist",list);return list.includes(id)}
export function addToCart(id,qty=1){id=Number(id);let cart=getFromStorage("nova_cart",[]);const found=cart.find(i=>i.id===id);if(found)found.qty+=qty;else cart.push({id,qty});saveToStorage("nova_cart",cart);toast("Added to cart");document.dispatchEvent(new CustomEvent("store:updated"))}
export function removeCartItem(id){saveToStorage("nova_cart",getFromStorage("nova_cart",[]).filter(i=>i.id!==Number(id)));document.dispatchEvent(new CustomEvent("store:updated"))}
export function updateCartQty(id,qty){let cart=getFromStorage("nova_cart",[]);const item=cart.find(i=>i.id===Number(id));if(item)item.qty=Math.max(1,Math.min(qty,getProduct(id)?.stock||99));saveToStorage("nova_cart",cart);document.dispatchEvent(new CustomEvent("store:updated"))}
export function renderProductGrid(list,container){if(!container)return;container.innerHTML=list.map((p,i)=>`
<article class="product-card" style="animation-delay:${Math.min(i*40,300)}ms">
<a class="product-image" href="product.html?id=${p.id}"><img loading="lazy" src="${imageSrc(p)}" alt="${p.name}">${p.discount?`<span class="badge">-${p.discount}%</span>`:""}<button class="wish-btn ${isWished(p.id)?"active":""}" data-wish="${p.id}" aria-label="Wishlist ${p.name}" type="button">${isWished(p.id)?"♥":"♡"}</button></a>
<div class="product-info"><h3><a href="product.html?id=${p.id}">${p.name}</a></h3><div class="product-meta"><span class="price">${money(p.price)} <span class="old-price">${money(p.oldPrice)}</span></span><span class="rating">★ ${p.rating}</span></div>
<div class="card-actions"><button class="mini-btn primary" data-cart="${p.id}">Add to cart</button><a class="mini-btn" href="product.html?id=${p.id}">View</a></div></div></article>`).join("");
container.querySelectorAll("[data-cart]").forEach(b=>b.addEventListener("click",()=>addToCart(b.dataset.cart)));
container.querySelectorAll("[data-wish]").forEach(b=>b.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();const active=toggleWishlist(b.dataset.wish);b.classList.toggle("active",active);b.textContent=active?"♥":"♡";toast(active?"Saved to wishlist":"Removed from wishlist");document.dispatchEvent(new CustomEvent("store:updated"))}))}
export function updateHeaderCounts(){document.querySelectorAll("[data-cart-count]").forEach(x=>x.textContent=cartCount());document.querySelectorAll("[data-wish-count]").forEach(x=>x.textContent=wishCount())}
