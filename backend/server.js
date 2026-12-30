import { webhook } from "./controllers/payments.js";
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import 'dotenv/config'
import connectDB from './config/mongodb.js';
import connectCloudinary from './config/cloudinary.js';
import userRouter from './routes/userRoute.js';
import productRouter from './routes/productRoute.js';
import cartRouter from './routes/cartRoute.js';
import orderRouter from './routes/orderRoute.js';

//App config
const app=express()
const port=process.env.PORT || 4000;
connectDB()
connectCloudinary()

//Middleware
const raw = express.raw({type:"application/json"});
app.post("/api/orders/webhooks/stripe", raw, webhook("Stripe"));
app.post("/api/orders/webhooks/razorpay", raw, webhook("Razorpay"));
app.use(express.json());
app.use(cors());


//api endpoints
app.get('/favicon.ico', (_req, res) => {
    res.sendFile(fileURLToPath(new URL('./favicon.ico', import.meta.url)));
});
app.use('/api/user',userRouter);
app.use('/api/product',productRouter)
app.use('/api/cart',cartRouter)
app.use('/api/orders',orderRouter)



app.get('/',(req, res) =>{
    res.send("API Working");
})

app.listen(port, ()=>console.log("server started on PORT:"+port));
