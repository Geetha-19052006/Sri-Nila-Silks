import {CATS} from './categories.js';

export const PRODUCT_BRANDS=['Sri Nila Heritage','Nila Bridal Studio','Kovilpattti Looms','Nila Festive Edit'];
export const brandForProduct=product=>PRODUCT_BRANDS[(Math.abs(Number(typeof product==='object'?product.id:product)||0)-1+PRODUCT_BRANDS.length)%PRODUCT_BRANDS.length];
export const PRODUCT_COLOR_BUCKETS=['Royal Blue','Maroon','Red','Gold','Green','Olive Green','Ice Blue','Mint','Pink','Purple','Yellow','Ivory','Black','Multi'];
const COLOR_BUCKET_ALIASES={navy:'Royal Blue',teal:'Royal Blue',blue:'Royal Blue',multicolor:'Multi','multi color':'Multi','multi colour':'Multi'};
const normalizeBucket=value=>{const key=String(value||'').trim().toLowerCase().replace(/[_-]+/g,' ').replace(/\s+/g,' ');return PRODUCT_COLOR_BUCKETS.find(bucket=>bucket.toLowerCase()===key)||COLOR_BUCKET_ALIASES[key]||''};
export const normalizeProductColor=normalizeBucket;
const normalizeSearchText=value=>String(value||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const titleCase=value=>String(value||'').replace(/\b[a-z]/g,letter=>letter.toUpperCase());
const categoryLabelFor=product=>({sarees:'Saree',salwar:'Salwar Suit',lehengas:'Lehenga',kurtis:'Kurti','lounge-wear':'Lounge Wear',handbags:'Handbag',bottles:'Bottle',bedcovers:'Bed Cover'})[product.cat]||CATS.find(category=>category.id===product.cat)?.n||'Product';
const productNameFor=(product,colorBucket)=>{
  const categoryLabel=categoryLabelFor(product);
  const materialWords=normalizeSearchText(product.mat).split(' ').filter(Boolean);
  const categoryWords=normalizeSearchText(`${categoryLabel} ${product.cat}`).split(' ').filter(Boolean);
  const ignored=new Set([...materialWords,...categoryWords,'saree','sarees','salwar','suit','suits','lehenga','lehengas','kurti','kurtis','kurta','kurtas','set','sets','wear','clothing','girls','boys','kids','accessories','handbag','handbags','bag','bags','bed','cover','covers','bottle','bottles','lounge','nightwear']);
  const descriptor=titleCase(normalizeSearchText(product.sub).split(' ').filter(word=>!ignored.has(word)).join(' '));
  const parts=[colorBucket,descriptor,product.mat,categoryLabel].filter(Boolean);
  const uniqueParts=parts.filter((part,index)=>parts.findIndex(candidate=>normalizeSearchText(candidate)===normalizeSearchText(part))===index);
  return `${uniqueParts.join(' ')} Style ${String(product.id).padStart(2,'0')}`;
};
const nameHasColorConflict=(name,colorBucket)=>{
  const normalized=normalizeSearchText(name);
  const allowed={ 'Royal Blue':['blue'],'Ice Blue':['ice','blue'],'Olive Green':['olive','green'] }[colorBucket]||[normalizeSearchText(colorBucket)];
  const keywords=['maroon','red','blue','green','pink','gold','ivory','black','yellow','purple','mint','olive','ice'];
  return keywords.some(keyword=>normalized.split(' ').includes(keyword)&&!allowed.includes(keyword));
};
export const productImageFor=(product,offset=0)=>{
  const photos=PH.items[product?.cat]||[];
  return photos.length?photos[(Math.abs(Number(product?.id)||0)-1+offset)%photos.length]:PH.cat[product?.cat]||'';
};
export const buildProductSearchFields=product=>{
  const categoryName=CATS.find(category=>category.id===product.cat)?.n||'';
  const fields=[product.name,product.colorBucket,product.mat,product.cat,categoryName,product.sub,product.brand];
  const searchText=normalizeSearchText(fields.join(' '));
  return{...product,searchText,searchKeywords:[...new Set(searchText.split(' ').filter(Boolean))]};
};
export const productSearchTokens=query=>normalizeSearchText(query).split(' ').filter(Boolean);
export const productMatchesSearch=(product,query)=>{
  const tokens=productSearchTokens(query);
  const searchable=product.searchText||buildProductSearchFields(product).searchText;
  return tokens.every(token=>searchable.split(' ').includes(token));
};
export const productSearchScore=(product,query)=>{
  const normalized=normalizeSearchText(query);
  if(!normalized)return 0;
  const name=normalizeSearchText(product.name);
  const color=normalizeSearchText(product.colorBucket);
  if(normalized===color)return 4;
  if(normalized===name)return 3;
  if(name.startsWith(normalized))return 2;
  return 1;
};
export const syncProductCatalogFields=(product,forceCanonicalName=false)=>{
  const image=productImageFor(product);
  const colorBucket=COLOR_BUCKET_BY_IMAGE[image]||normalizeBucket(product.colorBucket)||normalizeBucket(product.color||product.colorName||product.shade);
  const shouldRegenerateName=forceCanonicalName||/\bstyle\s+\d+\b/i.test(product.name||'')||nameHasColorConflict(product.name||'',colorBucket);
  const sourceVariants=Array.isArray(product.variants)&&product.variants.length?product.variants:null;
  const variants=sourceVariants?sourceVariants.map(variant=>{
    const variantColor=normalizeBucket(variant.colorBucket||variant.color)||colorBucket;
    const variantId=String(variant.variantId||`${product.id}-${normalizeSearchText(variantColor).replace(/\s+/g,'-')}`);
    const sourceGallery=Array.isArray(variant.gallery)?variant.gallery:Array.isArray(variant.images)?variant.images:[variant.image||image];
    const gallery=sourceGallery.map(item=>typeof item==='string'?item:item?.src).filter(Boolean);
    const safeGallery=gallery.length?gallery:[variant.image||image];
    return{...variant,variantId,colorBucket:variantColor,image:variant.image||safeGallery[0],gallery:safeGallery,images:safeGallery};
  }):[{
    variantId:`${product.id}-${normalizeSearchText(colorBucket).replace(/\s+/g,'-')}`,
    colorBucket,
    image,
    gallery:[image],
    images:[image],
    ownerProductId:product.id,
    ownerVariantId:`${product.id}-${normalizeSearchText(colorBucket).replace(/\s+/g,'-')}`,
  }];
  const primaryVariant=variants.find(variant=>variant.colorBucket===colorBucket)||variants[0];
  const primaryGallery=primaryVariant.gallery||[primaryVariant.image||image];
  const synced={...product,image:primaryVariant.image||image,images:primaryGallery,gallery:primaryGallery,variantId:primaryVariant.variantId,galleryOwnerProductId:primaryVariant.ownerProductId||product.galleryOwnerProductId,galleryOwnerVariantId:primaryVariant.ownerVariantId||product.galleryOwnerVariantId,variants,colorBucket,color:colorBucket,colors:[...new Set(variants.map(variant=>variant.colorBucket).filter(Boolean))],name:shouldRegenerateName?productNameFor(product,colorBucket):String(product.name||'').trim()};
  return buildProductSearchFields(synced);
};
export const makeProducts=()=>{
  let id=1;
  const products=[];
  CATS.forEach(category=>{
    const count=PH.items[category.id]?Math.min(12,PH.items[category.id].length):8;
    for(let i=0;i<count;i++){
      const productId=id++;
      const sub=category.s[i%category.s.length];
      const mrp=Math.round(category.b*(0.8+i*0.15)/10)*10;
      const off=10+((i*7+category.n.length)%30);
      const product={id:productId,brand:brandForProduct(productId),cat:category.id,sub,mrp,price:Math.round(mrp*(100-off)/100),off,mat:category.m[i%3],rating:(3.8+((i*3)%12)/10).toFixed(1),sold:(i*37+category.n.length*11)%90+10,stock:i%7===5?0:20+i*3,new:i>=4,sizes:['clothing'].includes(category.id)||['sarees','kurtis','salwar','lehengas','blouses','lounge-wear'].includes(category.id)||(category.id.startsWith('kids-')&&category.id!=='kids-accessories')?(category.id==='sarees'?['Free']:['S','M','L','XL']):null};
      products.push(syncProductCatalogFields(product,true));
    }
  });
  return products;
};

export const COLOR_BUCKET_BY_IMAGE={
  '/assets/image-1.jpg':'Gold','/assets/image-2.jpg':'Pink','/assets/image-3.jpg':'Olive Green','/assets/image-4.jpg':'Purple','/assets/image-5.jpg':'Ivory','/assets/image-6.jpg':'Multi','/assets/image-7.jpg':'Ivory','/assets/image-8.jpg':'Purple','/assets/image-9.jpg':'Mint','/assets/image-10.jpg':'Pink','/assets/image-11.jpg':'Black','/assets/image-12.jpg':'Royal Blue','/assets/image-13.jpg':'Royal Blue','/assets/image-14.jpg':'Pink','/assets/image-15.jpg':'Green','/assets/image-16.jpg':'Red','/assets/image-17.jpg':'Ice Blue','/assets/image-18.jpg':'Pink','/assets/image-19.jpg':'Pink',
  '/assets/image-21.jpg':'Red','/assets/image-22.jpg':'Pink','/assets/image-23.jpg':'Yellow','/assets/image-24.jpg':'Pink','/assets/image-25.jpg':'Multi','/assets/image-26.jpg':'Pink','/assets/image-27.jpg':'Red','/assets/image-28.jpg':'Ice Blue','/assets/image-29.jpg':'Ivory','/assets/image-30.jpg':'Purple','/assets/image-31.jpg':'Pink','/assets/image-32.jpg':'Yellow','/assets/image-33.jpg':'Red',
  '/assets/image-35.jpg':'Yellow','/assets/image-36.jpg':'Green','/assets/image-37.jpg':'Pink','/assets/image-38.jpg':'Maroon','/assets/image-39.jpg':'Green','/assets/image-40.jpg':'Yellow','/assets/image-41.jpg':'Red','/assets/image-42.jpg':'Ivory','/assets/image-43.jpg':'Red','/assets/image-44.jpg':'Yellow','/assets/image-45.jpg':'Maroon','/assets/image-46.jpg':'Maroon','/assets/image-47.jpg':'Pink','/assets/image-48.jpg':'Pink',
  '/assets/image-50.jpg':'Yellow','/assets/image-51.jpg':'Gold','/assets/image-52.jpg':'Black','/assets/image-53.jpg':'Ivory','/assets/image-54.jpg':'Pink','/assets/image-55.jpg':'Pink','/assets/image-56.jpg':'Maroon','/assets/image-57.jpg':'Ice Blue','/assets/image-58.jpg':'Pink','/assets/image-59.jpg':'Pink','/assets/image-60.jpg':'Royal Blue','/assets/image-61.jpg':'Multi','/assets/image-62.jpg':'Gold',
  '/assets/lifestyle/lounge-wear.jpg':'Olive Green','/assets/lifestyle/lounge-product-1.jpg':'Maroon','/assets/lifestyle/lounge-product-2.jpg':'Pink','/assets/lifestyle/lounge-product-3.jpg':'Ivory','/assets/lifestyle/lounge-product-4.jpg':'Pink',
  '/assets/image-64.jpg':'Red','/assets/image-65.jpg':'Pink','/assets/image-66.jpg':'Multi','/assets/image-67.jpg':'Green','/assets/image-68.jpg':'Purple','/assets/image-69.jpg':'Pink','/assets/image-70.jpg':'Olive Green','/assets/image-71.jpg':'Black','/assets/image-72.jpg':'Black','/assets/image-73.jpg':'Ivory','/assets/image-74.jpg':'Multi','/assets/image-75.jpg':'Purple','/assets/image-76.jpg':'Black','/assets/image-77.jpg':'Gold','/assets/image-78.jpg':'Gold',
  '/assets/image-80.jpg':'Multi','/assets/image-81.jpg':'Pink','/assets/image-82.jpg':'Black','/assets/image-83.jpg':'Red','/assets/image-84.jpg':'Royal Blue','/assets/image-85.jpg':'Mint','/assets/image-86.jpg':'Multi','/assets/image-87.jpg':'Multi','/assets/image-88.jpg':'Black','/assets/image-89.jpg':'Ivory','/assets/image-90.jpg':'Pink','/assets/image-91.jpg':'Pink',
  '/assets/image-93.jpg':'Ivory','/assets/image-94.jpg':'Green','/assets/image-95.jpg':'Olive Green','/assets/image-96.jpg':'Ice Blue','/assets/image-97.jpg':'Pink','/assets/image-98.jpg':'Multi','/assets/image-99.jpg':'Gold','/assets/image-100.jpg':'Ivory','/assets/image-101.jpg':'Ivory','/assets/image-102.jpg':'Multi','/assets/image-103.jpg':'Ivory','/assets/image-104.jpg':'Mint','/assets/image-105.jpg':'Pink','/assets/image-106.jpg':'Royal Blue','/assets/image-107.jpg':'Royal Blue',
  '/assets/kids/girls-ethnic.jpg':'Multi','/assets/kids/girls-dresses.jpg':'Red','/assets/kids/girls-casual.jpg':'Green','/assets/kids/party-wear.jpg':'Multi','/assets/kids/boys-ethnic.jpg':'Multi','/assets/kids/boys-clothing.jpg':'Royal Blue','/assets/kids/boys-party.jpg':'Ivory','/assets/kids/kids-accessories.jpg':'Multi',
};

export const PH={cat:{sarees:'/assets/image-1.jpg',kurtis:'/assets/image-2.jpg',salwar:'/assets/image-3.jpg',lehengas:'/assets/image-4.jpg',handbags:'/assets/image-5.jpg',bottles:'/assets/image-6.jpg',bedcovers:'/assets/image-7.jpg','lounge-wear':'/assets/lifestyle/lounge-wear.jpg','kids-girls-ethnic':'/assets/kids/girls-ethnic.jpg','kids-girls-dresses':'/assets/kids/girls-dresses.jpg','kids-girls-casual':'/assets/kids/girls-casual.jpg','kids-girls-party':'/assets/kids/party-wear.jpg','kids-boys-ethnic':'/assets/kids/boys-ethnic.jpg','kids-boys-clothing':'/assets/kids/boys-clothing.jpg','kids-boys-party':'/assets/kids/boys-party.jpg','kids-accessories':'/assets/kids/kids-accessories.jpg'},items:{'lounge-wear':['/assets/lifestyle/lounge-product-1.jpg','/assets/lifestyle/lounge-product-2.jpg','/assets/lifestyle/lounge-product-3.jpg','/assets/lifestyle/lounge-product-4.jpg'],sarees:['/assets/image-8.jpg','/assets/image-9.jpg','/assets/image-10.jpg','/assets/image-11.jpg','/assets/image-12.jpg','/assets/image-13.jpg','/assets/image-14.jpg','/assets/image-15.jpg','/assets/image-16.jpg','/assets/image-17.jpg','/assets/image-18.jpg','/assets/image-19.jpg','/assets/image-1.jpg'],kurtis:['/assets/image-21.jpg','/assets/image-22.jpg','/assets/image-23.jpg','/assets/image-24.jpg','/assets/image-25.jpg','/assets/image-26.jpg','/assets/image-27.jpg','/assets/image-28.jpg','/assets/image-29.jpg','/assets/image-30.jpg','/assets/image-31.jpg','/assets/image-32.jpg','/assets/image-33.jpg','/assets/image-2.jpg'],salwar:['/assets/image-35.jpg','/assets/image-36.jpg','/assets/image-37.jpg','/assets/image-38.jpg','/assets/image-39.jpg','/assets/image-40.jpg','/assets/image-41.jpg','/assets/image-42.jpg','/assets/image-43.jpg','/assets/image-44.jpg','/assets/image-45.jpg','/assets/image-46.jpg','/assets/image-47.jpg','/assets/image-48.jpg','/assets/image-3.jpg'],lehengas:['/assets/image-50.jpg','/assets/image-51.jpg','/assets/image-52.jpg','/assets/image-53.jpg','/assets/image-54.jpg','/assets/image-55.jpg','/assets/image-56.jpg','/assets/image-57.jpg','/assets/image-58.jpg','/assets/image-59.jpg','/assets/image-60.jpg','/assets/image-61.jpg','/assets/image-62.jpg','/assets/image-4.jpg'],handbags:['/assets/image-64.jpg','/assets/image-65.jpg','/assets/image-66.jpg','/assets/image-67.jpg','/assets/image-68.jpg','/assets/image-69.jpg','/assets/image-70.jpg','/assets/image-71.jpg','/assets/image-72.jpg','/assets/image-73.jpg','/assets/image-74.jpg','/assets/image-75.jpg','/assets/image-76.jpg','/assets/image-77.jpg','/assets/image-78.jpg','/assets/image-5.jpg'],bottles:['/assets/image-80.jpg','/assets/image-81.jpg','/assets/image-82.jpg','/assets/image-83.jpg','/assets/image-84.jpg','/assets/image-85.jpg','/assets/image-86.jpg','/assets/image-87.jpg','/assets/image-88.jpg','/assets/image-89.jpg','/assets/image-90.jpg','/assets/image-91.jpg','/assets/image-6.jpg'],bedcovers:['/assets/image-93.jpg','/assets/image-94.jpg','/assets/image-95.jpg','/assets/image-96.jpg','/assets/image-97.jpg','/assets/image-98.jpg','/assets/image-99.jpg','/assets/image-100.jpg','/assets/image-101.jpg','/assets/image-102.jpg','/assets/image-103.jpg','/assets/image-104.jpg','/assets/image-105.jpg','/assets/image-106.jpg','/assets/image-107.jpg','/assets/image-7.jpg']}};

