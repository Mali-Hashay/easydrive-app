import React, { useState, useEffect } from 'react';
import styles from './PopularCars.module.css';
import CarCard from '../cars/CarCard';
import { getPopularCars } from '../../api/carsApi';

export default function PopularCars() {
    const [cars, setCars] = useState([]);

    useEffect(() => {
        const loadPopularCars = async () => {
            try {
                const data = await getPopularCars();
                setCars(data);
            }
            catch {
                // the error is already logged in carsApi;
                // the home page works without this section, so it simply stays hidden
            }
        };

        loadPopularCars();
    }, []);

    if (cars.length === 0)
        return null;

    return (
        <section className={styles.section}>
            <h2 className={styles.title}>רכבים פופולריים</h2>

            <div className={styles.carsContainer}>
                {cars.map((car) => (
                    <CarCard key={`${car.brand}-${car.model}`} car={car} />
                ))}
            </div>
        </section>
    );
}
