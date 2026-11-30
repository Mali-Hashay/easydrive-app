import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './MainBanner.module.css';

const CAR_IMAGES = [
  // Mitsubishi Outlander, 1920x950
  "https://res.cloudinary.com/x6xidnvr/image/upload/e_trim/c_limit,w_1600/f_auto,q_auto/v1786836938/a809ed25e3bda762615b336dc970bae9e74179c98ff9e411ce71f579e3e54828.png",
  // BYD Atto 3, 1667x1250
  "https://res.cloudinary.com/x6xidnvr/image/upload/e_trim/c_limit,w_1600/f_auto,q_auto/v1784130407/BYD_Atto_3_hzvxmr.png",
  // Hyundai Elantra, 1356x768
  "https://res.cloudinary.com/x6xidnvr/image/upload/e_trim/c_limit,w_1600/f_auto,q_auto/v1796042757/%D7%99%D7%95%D7%A0%D7%93%D7%90%D7%99_%D7%90%D7%9C%D7%A0%D7%98%D7%A8%D7%94_-_%D7%A9%D7%A7%D7%95%D7%A3_wrmi9e.png",
  // Kia Sportage, 930x460
  "https://res.cloudinary.com/x6xidnvr/image/upload/e_trim/c_limit,w_1600/f_auto,q_auto/v1787501412/d4c6973bfaef5ea8098f63fd6f9508e6edb5d019aef15eca659e4260b8ebfc88.png"
];

export default function MainBanner() {
    const navigate = useNavigate();
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    
    useEffect(() => {
        if (CAR_IMAGES.length <= 1) 
            return;

        const interval = setInterval(() => {
            setCurrentImageIndex((prevIndex) => 
                (prevIndex + 1) % CAR_IMAGES.length
            );
        }, 4000);

        return () => clearInterval(interval);
    }, []);

    return (
        <section className={styles.hero}>
            <div className={styles.container}>
                <div className={styles.imageContainer}>
                    <img 
                        key={currentImageIndex}
                        src={CAR_IMAGES[currentImageIndex]} 
                        alt="רכב להשכרה" 
                        className={styles.carImage} 
                    />
                </div>

                <div className={styles.content}>
                    <h1 className={styles.title}>
                        השכרת רכב <br />
                        <span className={styles.highlight}>בקליק</span> אחד.
                    </h1>
                    
                    <p className={styles.subtitle}>
                        תהליך השכרה פשוט, שקוף ומהיר. מצאו את הרכב המושלם עבורכם ללא עמלות נסתרות ובלי אותיות קטנות.
                    </p>
                    
                    <button
                        className={styles.ctaButton}
                        onClick={() => navigate('/rental')}
                    >
                        מעבר להשכרת רכב
                    </button>
                </div>
            </div>
        </section>
    );
}