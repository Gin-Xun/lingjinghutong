// 轮播图功能
// 使用全局变量，确保可以在不同文件中访问
if (!window.carouselInterval) {
    window.carouselInterval = null;
}
if (!window.carouselCurrentSlide) {
    window.carouselCurrentSlide = 0;
}

function initializeCarousel() {
    // 先清理之前的定时器
    if (window.carouselInterval) {
        clearInterval(window.carouselInterval);
        window.carouselInterval = null;
    }
    
    const slides = document.querySelectorAll('.carousel-slide');
    const dots = document.querySelectorAll('.carousel-dot');
    
    if (slides.length === 0) {
        console.log('未找到轮播图元素');
        return;
    }
    
    // 显示指定幻灯片
    function showSlide(index) {
        // 确保索引在有效范围内
        if (index < 0) index = slides.length - 1;
        if (index >= slides.length) index = 0;
        
        // 隐藏所有幻灯片
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));
        
        // 显示当前幻灯片
        slides[index].classList.add('active');
        if (dots[index]) {
            dots[index].classList.add('active');
        }
        
        window.carouselCurrentSlide = index;
    }
    
    // 点击圆点切换幻灯片
    dots.forEach((dot, index) => {
        // 使用 once: false 确保可以重复添加，但先移除旧的
        dot.onclick = null;
        dot.addEventListener('click', () => {
            if (window.carouselInterval) {
                clearInterval(window.carouselInterval);
            }
            showSlide(index);
            startAutoCarousel();
        });
    });
    
    // 下一张幻灯片
    function nextSlide() {
        showSlide(window.carouselCurrentSlide + 1);
    }
    
    // 开始自动轮播
    function startAutoCarousel() {
        if (window.carouselInterval) {
            clearInterval(window.carouselInterval);
        }
        window.carouselInterval = setInterval(nextSlide, 5000);
    }
    
    // 初始化显示第一张幻灯片
    showSlide(0);
    
    // 开始自动轮播
    startAutoCarousel();
    
    // 鼠标悬停时暂停轮播
    const carousel = document.querySelector('.carousel');
    if (carousel) {
        // 移除旧的事件监听器（如果存在）
        carousel.onmouseenter = null;
        carousel.onmouseleave = null;
        
        carousel.addEventListener('mouseenter', () => {
            if (window.carouselInterval) {
                clearInterval(window.carouselInterval);
            }
        });
        
        carousel.addEventListener('mouseleave', () => {
            startAutoCarousel();
        });
    }
    
    console.log('轮播图初始化完成');
}

// 清理轮播图定时器
function cleanupCarousel() {
    if (window.carouselInterval) {
        clearInterval(window.carouselInterval);
        window.carouselInterval = null;
    }
}

// 页面卸载时清理资源
window.addEventListener('beforeunload', cleanupCarousel);