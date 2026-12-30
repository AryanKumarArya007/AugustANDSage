import {v2 as cloudinary} from "cloudinary";
import productModel from "../models/productModel.js";


// Preserve the original records and past orders while presenting the INR catalog.
export function storefrontProduct(product) {
  if (!product) return product;
  const price = product.price < 100 ? product.price * 100 - 1 : product.price;
  return { ...product, price: Math.min(3000, Math.max(800, price)) };
}

//function for adding product
const addProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      subCategory,
      sizes,
      bestseller,
    } = req.body;
    if (!Number.isFinite(Number(price)) || Number(price)<800 || Number(price)>3000) {
      return res.json({success:false,message:"Enter a price from ₹800 to ₹3,000"})
    }
    const image1 =req.files.image1 && req.files.image1[0];
    const image2 =req.files.image2 && req.files.image2[0];
    const image3 =req.files.image3 && req.files.image3[0];
    const image4 =req.files.image4 && req.files.image4[0];

    const images=[ image1, image2, image3,image4].filter((item)=>item !== undefined);
    if (category !== "Accessories" && subCategory !== "Sneakers" && images.length < 3) {
      return res.json({success:false,message:"Upload at least three on-model photos from different angles."});
    }
      
    let imagesUrl=await Promise.all(
      images.map(async (item)=> {
        let result = await cloudinary.uploader.upload(item.path,{resource_type:'image'});
        return result.secure_url
      })
    )
    
    const productData={
      name,
      composition: req.body.composition,
      origin: req.body.origin,
      description,
      category, 
      price:Number(price),
      subCategory,
      bestseller:bestseller=== "true" ? true:false,
      sizes:JSON.parse(sizes),
      image:imagesUrl,
      date:Date.now(),
    }


    console.log(productData)
    
    const product=new productModel(productData);
    await product.save()

      res.json({success:true,message:"Product added"})

  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

//function for listing product------------------------------------------------------
const listProducts = async (req, res) => {
  try {
    const products=(await productModel.find({}).lean()).map(storefrontProduct);
    res.json({success:true,products})
  }catch(error){
     console.log(error);
    res.json({ success: false, message: error.message });
  }
};

//function for removing product-------------------------------------------------------
const removeProduct = async (req, res) => {
 try{
    await productModel.findByIdAndDelete(req.body.id)
    res.json({success:true,message:"product removed"})
 }catch(error){
  console.log(error);
    res.json({ success: false, message: error.message });
 }
};

//function for single product----------------------------------------------------------
const singleProduct = async (req, res) => {
  try{
    const {productId}=req.body
    const product=storefrontProduct(await productModel.findById(productId).lean())
    res.json({success:true,product})
 }catch(error){
  console.log(error);
    res.json({ success: false, message: error.message });
 }
};

export { listProducts, singleProduct, removeProduct, addProduct };
