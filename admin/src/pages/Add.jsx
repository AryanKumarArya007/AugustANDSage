import categories from '../categories.json'
import React, { useState } from 'react'
import {assets} from "../assets/assets"
import axios from "axios"
import { backendUrl } from '../App'
import { toast } from 'react-toastify'

const Add = ({token}) => {

    const [image1, setImage1]=useState(false)
    const [image2, setImage2]=useState(false)
    const [image3, setImage3]=useState(false)
    const [image4, setImage4]=useState(false)

    const [name, setName]=useState("");
    const [description, setDescription]=useState("")
    const [composition, setComposition]=useState("")
    const [origin, setOrigin]=useState("")
    const [price, setPrice]=useState("")
    const [category, setCategory]=useState("Men")
    const [subCategory, setSubCategory]=useState(categories.Men[0])
    const [bestseller, setBestseller]=useState(false)
    const [sizes, setSizes]=useState([])
    


    const onSubmitHandler =async (e)=> {
        e.preventDefault();

        try{

            const formData=new FormData()

            formData.append("name",name)
            formData.append("description",description)
            formData.append("composition",composition.trim())
            formData.append("origin",origin.trim())
            formData.append("price",price)
            formData.append("category",category)
            formData.append("subCategory",subCategory)
            formData.append("bestseller",bestseller)
            formData.append("sizes",JSON.stringify(sizes.map(s=>s.trim()).filter(Boolean)))

          image1  && formData.append("image1",image1)
          image2  && formData.append("image2",image2)
          image3 && formData.append("image3",image3)
          image4  && formData.append("image4",image4)

          const response =await axios.post(backendUrl+ "/api/product/add",formData,{headers:{token}})
          
            if(response.data.success){
                toast.success(response.data.message)
                setName('')
                setDescription("")
                setComposition("")
                setOrigin("")
                setImage1(false)
                setImage2(false)
                setImage3(false)
                setImage4(false)
                setPrice('')


            }else{
                toast.error(response.data.message)
            }

        }catch(error){
            console.log(error)
            toast.error(error.message  )
        }
    }

  return (
    <form  onSubmit={onSubmitHandler} className='flex flex-col w-full items-start gap-3'>
        <div>
            <p className='mb-2'>Upload images</p>
            {category !== "Accessories" && subCategory !== "Sneakers" && <p className="mb-2 text-sm">Use 3–4 real photos of the same garment on a model, showing different angles.</p>}
        </div>

        <div className='flex gap-2'>
            <label htmlFor='image1'>
                <img className='w-20'   src={!image1 ? assets.upload_area : URL.createObjectURL(image1)} alt=""/>
                <input onChange={(e)=>setImage1(e.target.files[0])} type='file' id='image1' hidden />
            </label>
             <label htmlFor='image2'>
                <img className='w-20' src={!image2 ? assets.upload_area : URL.createObjectURL(image2)} alt=""/>
                <input onChange={(e)=>setImage2(e.target.files[0])} type='file' id='image2' hidden />
            </label>
             <label htmlFor='image3'>
                <img className='w-20'  src={!image3 ? assets.upload_area : URL.createObjectURL(image3)} alt=""/>
                <input onChange={(e)=>setImage3(e.target.files[0])} type='file' id='image3' hidden />
            </label>
             <label htmlFor='image4'>
                <img className='w-20'  src={!image4 ? assets.upload_area : URL.createObjectURL(image4)} alt=""/>
                <input onChange={(e)=>setImage4(e.target.files[0])} type='file' id='image4' hidden />
            </label>
        </div>

        <div className='w-full'>
            <p className='mb-2'>Product Name</p>
            <input onChange={(e)=>setName(e.target.value)} value={name} className='w-full max-w-[500px] px-3 py-2' type='text' placeholder='Type name of the product' required />
        </div>
        <div className='w-full'>
            <p className='mb-2'>Product description</p>
            <textarea  onChange={(e)=>setDescription(e.target.value)} value={description} className='w-full max-w-[500px] px-3 py-2' type='text' placeholder='Write about the product' required />
        </div>
          <label className="w-full">Composition
            <input className="block w-full max-w-[500px] px-3 py-2" value={composition} onChange={e=>setComposition(e.target.value)} placeholder="Fabric or fibre blend" />
          </label>
          <label className="w-full">Country of manufacture
            <input className="block w-full max-w-[500px] px-3 py-2" value={origin} onChange={e=>setOrigin(e.target.value)} placeholder="Verified country of origin" />
          </label>


        <div className='flex flex-col sm:flex-row gap-2 w-full sm:gap-8'>
            <div>
                <p  className='mb-2'>Category</p>
                <select onChange={(e)=>{setCategory(e.target.value);setSubCategory(categories[e.target.value][0]);setSizes([])}}  className='w-full px-3 py-2'>
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                    <option value="Kids">Kids</option><option>Accessories</option>

                </select>
            </div>

            <div>
                <p className='mb-2'>SubCategory</p>
                <select value={subCategory} onChange={(e)=>setSubCategory(e.target.value)} className='w-full px-3 py-2'>
                    {categories[category].map(c=><option key={c}>{c}</option>)} </select>
            </div>
            <div>
                <p className='mb-2'>Product Price (₹)</p>
                <input onChange={(e)=>setPrice(e.target.value)} value={price} className='w-full px-3 py-2 sm:w-[120px]' type='number' min='800' max='3000' required placeholder='1499' />
            </div>
        </div>

        <div>
            <label>Product sizes, separated by commas<input required className="block w-full p-2" placeholder="S, M, L or One size" value={sizes.join(',')} onChange={e=>setSizes(e.target.value.split(','))}/></label></div>
<div className='flex gap-2 mt-2'>
            <input onChange={()=>setBestseller(prev => !prev)} checked={bestseller} type='checkbox' id='bestseller' />
            <label className='cursor-pointer' htmlFor='bestseller' >Add to Bestseller</label>
        </div>

        <button type="submit" className='w-28 py-3 mt-4 bg-black text-white' >ADD</button>
      
    </form>
  )
}

export default Add
