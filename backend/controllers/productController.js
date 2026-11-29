import { v2 as cloudinary } from "cloudinary";
import productModel from "../models/productModel.js"

const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];
const sortSizes = (sizesArr) => {
    if (!Array.isArray(sizesArr)) return [];
    return [...sizesArr].sort((a, b) => {
        const iA = sizeOrder.indexOf(String(a).toUpperCase());
        const iB = sizeOrder.indexOf(String(b).toUpperCase());
        if (iA !== -1 && iB !== -1) return iA - iB;
        if (iA !== -1) return -1;
        if (iB !== -1) return 1;
        const numA = parseFloat(a);
        const numB = parseFloat(b);
        if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
        return String(a).localeCompare(String(b));
    });
};

//function for add product
const addProduct = async (req,res) => {
    try {
        const { name, description, price, category, subCategory, sizes, bestseller} = req.body

        const image1 = req.files.image1 && req.files.image1[0]
        const image2 = req.files.image2 && req.files.image2[0]
        const image3 = req.files.image3 && req.files.image3[0]
        const image4 = req.files.image4 && req.files.image4[0]

        const images = [image1, image2, image3, image4].filter((item)=> item !== undefined)
        let imagesUrl = await Promise.all(
            images.map(async (item)=> {
                let result = await cloudinary.uploader.upload(item.path,{resource_type:'image'});
                return result.secure_url;
            })
        )
        const productData = {
            name, description, category,
            price: Number(price),
            subCategory,
            bestseller: bestseller === "true" ? true : false,
            sizes: sortSizes(JSON.parse(sizes)),
            image: imagesUrl,
            date: Date.now()
        }
        console.log(productData);
        const product = new productModel(productData);
        await product.save()
        res.json({success: true, message:"Product Added"})
    } catch (error) {
        console.log(error)
        res.json({success:false, message:error.message})
    }
}

//function for list product
const listProducts = async (req,res) => {
    try {
        const products = await productModel.find({});
        res.json({success:true,products})
    } catch (error) {
        console.log(error)
        res.json({success: false, message: error.message})
    }
}

//function for removing product
const removeProduct = async (req,res) => {
    try {
        await productModel.findByIdAndDelete(req.body.id)
        res.json({success: true,message:"Product Removed"})
    } catch (error) {
        console.log(error)
        res.json({success: false, message: error.message})
    }
}

//function for single product info
const singleProduct = async(req,res) => {
    try {
        const { productId } = req.body
        const product = await productModel.findById(productId)
        res.json({success:true,product})
    } catch (error) {
        console.log(error)
        res.json({success: false, message: error.message})
    }
}

//function for updating product details
const updateProduct = async (req, res) => {
    try {
        const { id, name, description, price, category, subCategory, sizes, bestseller } = req.body;

        const product = await productModel.findById(id);
        if (!product) {
            return res.json({ success: false, message: "Product not found" });
        }

        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (description !== undefined) updateData.description = description;
        if (price !== undefined) updateData.price = Number(price);
        if (category !== undefined) updateData.category = category;
        if (subCategory !== undefined) updateData.subCategory = subCategory;
        if (bestseller !== undefined) updateData.bestseller = bestseller === "true" || bestseller === true;
        if (sizes !== undefined) {
            const parsedSizes = typeof sizes === 'string' ? JSON.parse(sizes) : sizes;
            updateData.sizes = sortSizes(parsedSizes);
        }

        // Handle existing images retained
        let currentImages = [];
        if (req.body.existingImages !== undefined) {
            try {
                currentImages = typeof req.body.existingImages === 'string'
                    ? JSON.parse(req.body.existingImages)
                    : req.body.existingImages;
            } catch (e) {
                currentImages = product.image || [];
            }
        } else {
            currentImages = product.image || [];
        }

        // Handle newly uploaded images
        if (req.files) {
            const image1 = req.files.image1 && req.files.image1[0];
            const image2 = req.files.image2 && req.files.image2[0];
            const image3 = req.files.image3 && req.files.image3[0];
            const image4 = req.files.image4 && req.files.image4[0];

            const newFiles = [image1, image2, image3, image4].filter((item) => item !== undefined);
            if (newFiles.length > 0) {
                const newUploadedUrls = await Promise.all(
                    newFiles.map(async (item) => {
                        let result = await cloudinary.uploader.upload(item.path, { resource_type: 'image' });
                        return result.secure_url;
                    })
                );
                currentImages = [...currentImages, ...newUploadedUrls];
            }
        }

        updateData.image = currentImages;

        const updated = await productModel.findByIdAndUpdate(id, updateData, { new: true });
        res.json({ success: true, message: "Product Updated Successfully", product: updated });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}

export { listProducts, addProduct, removeProduct, singleProduct, updateProduct }
