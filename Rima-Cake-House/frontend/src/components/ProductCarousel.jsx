import { useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectCoverflow, Navigation, Pagination } from "swiper/modules";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import ProductCard from "./ProductCard.jsx";
import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/navigation";
import "swiper/css/pagination";

export default function ProductCarousel({ products = [] }) {
  const reduceMotion = useReducedMotion();
  const prevRef = useRef(null);
  const nextRef = useRef(null);
  const paginationRef = useRef(null);
  if (!products.length) return null;
  return <div className="premium-carousel-wrap">
    <button ref={prevRef} className="carousel-arrow carousel-prev" aria-label="Previous cakes"><ChevronLeft/></button>
    <Swiper
      modules={[Autoplay, EffectCoverflow, Navigation, Pagination]}
      effect="coverflow"
      centeredSlides
      grabCursor
      slideToClickedSlide
      loop={products.length > 2}
      slidesPerView="auto"
      spaceBetween={22}
      speed={850}
      autoplay={reduceMotion ? false : { delay: 3200, disableOnInteraction: false, pauseOnMouseEnter: true }}
      coverflowEffect={{ rotate: 7, stretch: 0, depth: 120, modifier: 1.2, slideShadows: false }}
      navigation={{ prevEl: prevRef.current, nextEl: nextRef.current }}
      pagination={{ clickable: true, el: paginationRef.current }}
      onBeforeInit={swiper => {
        swiper.params.navigation.prevEl = prevRef.current;
        swiper.params.navigation.nextEl = nextRef.current;
        swiper.params.pagination.el = paginationRef.current;
      }}
      className="premium-product-swiper"
      breakpoints={{ 0: { spaceBetween: 12 }, 640: { spaceBetween: 18 }, 1024: { spaceBetween: 26 } }}
    >
      {products.map((product, index) => <SwiperSlide key={product._id || product.name}>
        <ProductCard product={product} index={index}/>
      </SwiperSlide>)}
    </Swiper>
    <button ref={nextRef} className="carousel-arrow carousel-next" aria-label="Next cakes"><ChevronRight/></button>
    <div ref={paginationRef} className="carousel-pagination"/>
  </div>;
}
