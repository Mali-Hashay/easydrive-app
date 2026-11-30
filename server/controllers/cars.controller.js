import express from 'express'
import mongoose from 'mongoose'
import Car from '../models/cars.model.js'
import Rental from '../models/rentals.model.js';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';

dayjs.extend(utc);
dayjs.extend(timezone);

const CarController={

    //GET
    getAll: async(req,res)=>{
        try{
             const cars=await Car.find(
                { status: { $ne: 'inactive' } },
                {  __v: 0}).lean();

             res.status(200).json(cars);
        }
        catch(err){
            console.error("Server Error in getAll cars:", err); 
            res.status(500).json({ message: "שגיאה פנימית בשרת בטעינת רשימת הרכבים" })
        }
    },

    //GET
    getById: async(req,res)=>{
        try{
            const {id}=req.params;
            const car= await Car.findById(id).select('-__v');
            if(!car)
                return res.status(404).json({error: 'הרכב המבוקש לא נמצא'});
             res.status(200).json(car);
        }
        catch(err){
            console.error("Server Error in getById car:", err); 
            res.status(500).json({ message: "שגיאה פנימית בשרת בשליפת פרטי הרכב" });
        }
    },

    //POST
    add: async(req,res)=>{

        try{
            const {brand,model,licensePlate,year,categories,seats,transmission,fuelType,
                mileage,dailyPrice,status,imageUrl}=req.body;

            if (!licensePlate || !brand || !model) 
                return res.status(400).json({ message: "יצרן, דגם ומספר רישוי הם שדות חובה" });

            const existingCar = await Car.findOne({licensePlate: licensePlate});
            if(existingCar)
                return res.status(400).json({ message: "רכב עם מספר רישוי זה כבר קיים במערכת" });

            const newCar=new Car({
                brand,
                model,
                licensePlate,
                year,
                categories,
                seats,
                transmission,
                fuelType,
                mileage,
                dailyPrice,
                status,
                imageUrl
            })

            await newCar.save();
             res.status(200).json(newCar)
        }
        catch(err){
           console.error("Server Error in add car:", err); 
           res.status(500).json({ message: "שגיאה פנימית בשרת במהלך הוספת הרכב" });
        }
    },
    
    //PATCH
    update: async(req,res)=>{
        try{
            const{ id}=req.params
             const {categories,
                    mileage,dailyPrice,status,imageUrl}=req.body;

            const car=await Car.findById(id);
            if(!car)
                return res.status(404).json({message: "הרכב המבוקש לא נמצא" });

            const allowedTransitions = {
                'available': ['rented', 'maintenance', 'inactive'],
                'rented' : ['available'],
                'maintenance' : ['available'],
                'inactive' : ['available']
            }

            if(status!==undefined && status!==car.status)
            {
                if(!allowedTransitions[car.status].includes(status))
                    return res.status(409).json({ message: "פעולה לא חוקית: לא ניתן לשנות את סטטוס הרכב לסטטוס המבוקש" });
                car.status = status;
            }
               
           // only these fields are allowed to be updated
            if (categories !== undefined) car.categories = categories;
            if (mileage !== undefined) car.mileage = mileage;
            if (dailyPrice !== undefined) car.dailyPrice = dailyPrice;
            if (imageUrl !== undefined) car.imageUrl = imageUrl;

            await car.save();
            res.status(200).json(car);
        }
        catch(err){
             console.error("Server Error in update car:", err); 
             res.status(500).json({ message: "שגיאה פנימית בשרת במהלך עדכון פרטי הרכב" });
        }
        },

    delete: async(req,res)=>{
        try{
            const {id} = req.params;
            const car = await Car.findById(id);
            if(!car)
                return res.status(404).json({message: "רכב לא נמצא"});
            if(car.status ==='rented')
                return res.status(409).json({message:" רכב מושכר, לא ניתן למחוק"});

            // deleting is permanent, so customers holding future bookings would be left without a car
            const futureBookingsCount = await Rental.countDocuments({ carId: id, status: 'confirmed' });
            if (futureBookingsCount > 0)
                return res.status(409).json({ message: `לרכב יש ${futureBookingsCount} הזמנות עתידיות. יש לבטל אותן לפני מחיקת הרכב` });

            car.status = 'inactive';
            await car.save();
            res.status(200).json({ id });
        }
        catch(err){
            console.error("Server Error in delete car:", err);
            res.status(500).json({ message: "שגיאה פנימית בשרת במהלך מחיקת הרכב" });
        }
    },

   getAvailableCars: async (req, res) => {
    try {
        const { pickupDate, pickupTime, returnDate, returnTime } = req.query;

        if (!pickupDate || !returnDate) {
            const allCars = await Car.find({ status: 'available' }).lean();
            return res.status(200).json(allCars);
        }

        // default to the start/end of the day when no time is provided
        const startTime = pickupTime || '00:00';
        const endTime = returnTime || '23:59';

        // normalize to Israel time so comparisons are consistent regardless of server timezone
        const userStart = dayjs.tz(`${pickupDate}T${startTime}`, 'Asia/Jerusalem').toDate();
        const userEnd = dayjs.tz(`${returnDate}T${endTime}`, 'Asia/Jerusalem').toDate();

        if (isNaN(userStart.getTime()) || isNaN(userEnd.getTime())) {
            return res.status(400).json({ message: "פורמט התאריכים שהוזנו אינו תקין" });
        }

        if (userStart > userEnd) {
            return res.status(400).json({ message: "תאריך ההתחלה אינו יכול להיות מאוחר מתאריך הסיום" });
        }

        // an overdue rental blocks its car regardless of dates until the admin completes it
        const blockingRentals = await Rental.find({
            $or: [
                {
                    status: { $in: ['active', 'confirmed'] },
                    pickupDate: { $lt: userEnd },
                    plannedReturnDate: { $gt: userStart }
                },
                { status: 'overdue' }
            ]
        }).select('carId pickupDate plannedReturnDate status').lean();

        const busyCarIds = blockingRentals.map(rental => rental.carId);

        const finalCars = await Car.find({
            _id: { $nin: busyCarIds },
            status: { $nin: ['maintenance', 'inactive'] }
        }).lean();

        res.status(200).json(finalCars);

    } catch (err) {
        console.error("Server Error in getAvailableCars:", err);
        res.status(500).json({ message: "שגיאה פנימית בשרת בחישוב זמינות הרכבים" });
    }
},

    //GET
    getPopular: async (req, res) => {
        try {
            const POPULAR_LIMIT = 4;

            // popularity is counted per model (brand + model), not per physical car,
            // so three identical cars don't show up as three separate cards
            const popularModels = await Rental.aggregate([
                { $match: { status: { $nin: ['cancelled', 'deleted'] } } },
                { $lookup: { from: 'cars', localField: 'carId', foreignField: '_id', as: 'car' } },
                { $unwind: '$car' },
                { $match: { 'car.status': { $ne: 'inactive' } } },
                {
                    $group: {
                        _id: { brand: '$car.brand', model: '$car.model' },
                        imageUrl: { $first: '$car.imageUrl' },
                        seats: { $first: '$car.seats' },
                        transmission: { $first: '$car.transmission' },
                        fuelType: { $first: '$car.fuelType' },
                        dailyPrice: { $min: '$car.dailyPrice' },
                        rentalsCount: { $sum: 1 }
                    }
                },
                { $sort: { rentalsCount: -1 } },
                { $limit: POPULAR_LIMIT },
                {
                    $project: {
                        _id: 0,
                        brand: '$_id.brand',
                        model: '$_id.model',
                        imageUrl: 1,
                        seats: 1,
                        transmission: 1,
                        fuelType: 1,
                        dailyPrice: 1,
                        rentalsCount: 1
                    }
                }
            ]);

            // with few rentals in the system, fill the missing spots with the newest models
            if (popularModels.length < POPULAR_LIMIT) {
                const newestModels = await Car.aggregate([
                    { $match: { status: { $ne: 'inactive' } } },
                    {
                        $group: {
                            _id: { brand: '$brand', model: '$model' },
                            imageUrl: { $first: '$imageUrl' },
                            seats: { $first: '$seats' },
                            transmission: { $first: '$transmission' },
                            fuelType: { $first: '$fuelType' },
                            dailyPrice: { $min: '$dailyPrice' },
                            newestYear: { $max: '$year' }
                        }
                    },
                    { $sort: { newestYear: -1 } }
                ]);

                for (const item of newestModels) {
                    if (popularModels.length >= POPULAR_LIMIT)
                        break;

                    const alreadyIncluded = popularModels.some(
                        (popular) => popular.brand === item._id.brand && popular.model === item._id.model
                    );
                    if (alreadyIncluded)
                        continue;

                    popularModels.push({
                        brand: item._id.brand,
                        model: item._id.model,
                        imageUrl: item.imageUrl,
                        seats: item.seats,
                        transmission: item.transmission,
                        fuelType: item.fuelType,
                        dailyPrice: item.dailyPrice,
                        rentalsCount: 0
                    });
                }
            }

            res.status(200).json(popularModels);
        }
        catch (err) {
            console.error("Server Error in getPopular cars:", err);
            res.status(500).json({ message: "שגיאה פנימית בשרת בטעינת הרכבים הפופולריים" });
        }
    }
}
export default CarController;