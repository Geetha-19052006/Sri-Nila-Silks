export const CATS=[
{id:'sarees',n:'Sarees',e:'',b:2800,s:['Silk Sarees','Cotton Sarees','Kanchipuram Sarees','Banarasi Sarees','Designer Sarees','Bridal Sarees','Soft Silk Sarees'],m:['Silk','Cotton','Soft Silk']},
{id:'salwar',n:'Salwar Suits',e:'',b:1800,s:['Designer Salwar Suits','Cotton Salwar Suits','Party Wear Salwar Suits','Traditional Salwar Suits'],m:['Cotton','Georgette','Silk']},
{id:'lehengas',n:'Lehenga',e:'',b:6500,s:['Bridal Lehengas','Party Wear Lehengas','Traditional Lehengas'],m:['Silk','Net','Velvet']},
{id:'kurtis',n:'Kurtis',e:'',b:900,s:['Cotton Kurtis','Anarkali Kurtis','Straight Kurtis','Designer Kurtis','Party Wear Kurtis'],m:['Cotton','Rayon','Georgette']},
{id:'lounge-wear',n:'Lounge Wear',e:'',b:1200,s:['Cotton Lounge Sets','Printed Nightwear','Soft Robes','Comfort Wear'],m:['Cotton','Modal','Rayon']},
{id:'bottles',n:'Bottles',e:'',b:450,s:['Water Bottles','Insulated Bottles','Stainless Steel Bottles','Reusable Bottles'],m:['Steel','Glass','Plastic']},
{id:'bedcovers',n:'Bed Covers',e:'',b:1400,s:['Cotton Bed Covers','Printed Bed Covers','Designer Bed Covers','Double Bed Covers','King Size Bed Covers'],m:['Cotton','Linen','Microfibre']},
{id:'handbags',n:'Handbags',e:'',b:1500,s:['Shoulder Bags','Tote Bags','Sling Bags','Clutches','Designer Handbags'],m:['Leather','Canvas','Jute']},
{id:'kids-girls-ethnic',n:"Girls' Ethnic Wear",e:'',b:1450,s:['Girls Anarkali','Festive Lehenga Sets','Girls Kurta Sets'],m:['Cotton','Silk Blend','Georgette']},
{id:'kids-girls-dresses',n:"Girls' Dresses",e:'',b:1100,s:['Printed Day Dresses','Party Dresses','Cotton Frocks'],m:['Cotton','Linen Blend','Rayon']},
{id:'kids-girls-casual',n:"Girls' Casual Wear",e:'',b:850,s:['Everyday Tops','Cotton Casual Sets','Comfort Trousers'],m:['Cotton','Jersey','Linen Blend']},
{id:'kids-girls-party',n:"Girls' Party Wear",e:'',b:1750,s:['Celebration Dresses','Festive Outfit Sets','Party Frocks'],m:['Cotton Blend','Georgette','Silk Blend']},
{id:'kids-boys-ethnic',n:"Boys' Ethnic Wear",e:'',b:1550,s:['Boys Kurta Sets','Festive Waistcoat Sets','Traditional Dhoti Sets'],m:['Cotton','Silk Blend','Linen']},
{id:'kids-boys-clothing',n:"Boys' Clothing",e:'',b:950,s:['Everyday Shirts','Cotton Sets','Comfort T-Shirts'],m:['Cotton','Linen Blend','Jersey']},
{id:'kids-boys-party',n:"Boys' Party Wear",e:'',b:1650,s:['Festive Kurta Sets','Party Waistcoat Sets','Celebration Clothing'],m:['Cotton Blend','Silk Blend','Linen']},
{id:'kids-accessories',n:'Kids Accessories',e:'',b:450,s:['Hair Accessories','Festive Accessories','Everyday Accessories'],m:['Fabric','Wood','Mixed']}
];
export const WOMEN_CATS=CATS.filter(c=>['sarees','salwar','lehengas','kurtis','lounge-wear','handbags'].includes(c.id));
export const KIDS_CATS=CATS.filter(c=>c.id.startsWith('kids-'));

