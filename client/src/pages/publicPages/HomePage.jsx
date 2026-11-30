import HowItWorks from "../../components/home/HowItWorks";
import MainBanner from "../../components/home/MainBanner";
import PopularCars from "../../components/home/PopularCars";
import WhyChooseUs from "../../components/home/WhyChooseUs";

export default function HomePage()
{
    return(
        <>
        <MainBanner></MainBanner>
        <PopularCars></PopularCars>
        <WhyChooseUs></WhyChooseUs>
        <HowItWorks></HowItWorks>
        </>
    )
}