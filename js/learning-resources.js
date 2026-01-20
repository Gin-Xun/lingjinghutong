import ModuleLoader from './module-loader.js'

// ===== 学习资源页：手风琴交互（全局事件委托兜底） =====
// 说明：通过首页“模块切换”进入时，页面不会触发 DOMContentLoaded，
// 如果初始化链路某处没跑到，会出现“点击无反应”。这里做一次全局兜底绑定，
// 且仅在 #learning-resources-module 内生效，避免影响其他模块。
if (!window.__learningResourcesAccordionBound) {
    window.__learningResourcesAccordionBound = true;
    document.addEventListener('click', (e) => {
        const moduleRoot = e.target.closest('#learning-resources-module');
        if (!moduleRoot) return;

        // 忽略按钮区域点击（预览/下载/播放等）
        if (
            e.target.closest('.chapter-actions') ||
            e.target.closest('.preview-btn') ||
            e.target.closest('.download-btn') ||
            e.target.closest('.video-play-btn')
        ) {
            return;
        }

        // 学段折叠/展开
        const gradeHeader = e.target.closest('.grade-header');
        if (gradeHeader) {
            e.preventDefault();
            e.stopPropagation();
            const gradeItem = gradeHeader.closest('.grade-item');
            if (!gradeItem) return;
            const isActive = gradeItem.classList.contains('active');
            gradeItem.classList.toggle('active', !isActive);
            gradeHeader.classList.toggle('open', !isActive);
            return;
        }

        // 单元折叠/展开
        const unitHeader = e.target.closest('.unit-header');
        if (unitHeader) {
            e.preventDefault();
            e.stopPropagation();
            const unitItem = unitHeader.closest('.unit-item');
            if (!unitItem) return;
            unitItem.classList.toggle('active');
            return;
        }
    });
}

ModuleLoader.prototype.initResourcesModule = function () {
    console.log('初始化学习资源页面模块');
    // 学习资源特定的初始化代码

    // 初始化新的手风琴目录
    this.initAccordionDirectory();

    // 初始化视频网格
    this.initVideoGrid();

    // 绑定搜索和筛选功能
    this.bindResourceFilters();

    // 绑定返回按钮
    this.bindBackButton();

    // 绑定PDF预览功能
    this.bindPdfPreview();

    // 初始化手风琴交互
    this.initAccordionInteractions();

    //// 初始化搜索功能
    //this.initSearchFunction();
}

// 绑定基础资源查看按钮
ModuleLoader.prototype.bindResourceViewButtons = function () {
    console.log('绑定资源查看按钮');
    
    // 使用事件委托，在文档级别监听点击事件
    // 这样即使按钮还没渲染，也能正常工作
    document.addEventListener('click', (e) => {
        const viewResourceBtn = e.target.closest('.view-resources-btn');
        if (viewResourceBtn) {
            e.preventDefault();
            e.stopPropagation();
            console.log('点击了查看资源按钮');
            
            // 触发资源页面打开事件
            const event = new CustomEvent('resources:open', {
                detail: { category: 'basic' }
            });
            document.dispatchEvent(event);
        }
    }, { once: false });
};

// 打开资源页面
ModuleLoader.prototype.openResourcesPage=function(category) {
    // 直接切换到资源页面模块
    const event = new CustomEvent('moduleSwitch', {
        detail: { moduleId: 'learning-resources' }
    });
    document.dispatchEvent(event);
};

// 加载资源页面
ModuleLoader.prototype.loadResourcesPage = async function() {
    try {
        const response = await fetch('modules/learning-resources.html');
        if (!response.ok) throw new Error('页面加载失败');

        const html = await response.text();
        const container = document.getElementById('module-container');

        if (container) {
            container.innerHTML = html;

            // 控制侧边栏显示/隐藏：learning-resources 不是 core 模块，应该隐藏
            if (typeof toggleSidebar === 'function') {
                toggleSidebar('learning-resources');
            }

            // 控制轮播图显示/隐藏：learning-resources 不是 core 模块，应该隐藏
            if (typeof toggleCarousel === 'function') {
                toggleCarousel('learning-resources');
            }

            // 更新导航状态
            this.updateNavigation('learning');

            // 触发模块加载完成事件
            const event = new CustomEvent('moduleLoaded', {
                detail: { moduleId: 'learning-resources' }
            });
            setTimeout(() => document.dispatchEvent(event), 100);
        }
    } catch (error) {
        console.error('加载资源页面失败:', error);
        this.showError('加载资源页面失败');
    }
}

//// 初始化PDF目录
//ModuleLoader.prototype.initPdfDirectory = function () {
//    const pdfItems = document.querySelectorAll('.pdf-item');
//    pdfItems.forEach(item => {
//        const header = item.querySelector('.pdf-header');
//        if (header) {
//            header.addEventListener('click', () => {
//                item.classList.toggle('expanded');
//                const icon = header.querySelector('.pdf-toggle');
//                if (icon) {
//                    if (item.classList.contains('expanded')) {
//                        icon.classList.remove('fa-chevron-right');
//                        icon.classList.add('fa-chevron-down');
//                    } else {
//                        icon.classList.remove('fa-chevron-down');
//                        icon.classList.add('fa-chevron-right');
//                    }
//                }
//            });
//        }
//    });
//}

// 手风琴目录初始化
ModuleLoader.prototype.initAccordionDirectory = function () {
    console.log('初始化手风琴目录');

    // 页面内的JavaScript已经处理了手风琴交互
    // 这里只需要绑定PDF预览按钮
    this.bindPdfPreview();
}

// 初始化手风琴交互
ModuleLoader.prototype.initAccordionInteractions = function () {
    console.log('初始化手风琴交互');

    // 交互逻辑已在文件顶部做了全局兜底绑定（window.__learningResourcesAccordionBound）
    // 这里保留方法入口，避免调用链报错。
}

// 初始化视频网格
ModuleLoader.prototype.initVideoGrid = function () {
    // 用事件委托，确保动态加载/移动端点击都可用
    if (this._videoGridBound) return;
    this._videoGridBound = true;

    document.addEventListener('click', (e) => {
        const moduleRoot = e.target.closest('#learning-resources-module');
        if (!moduleRoot) return;

        const videoCard = e.target.closest('.video-card');
        if (!videoCard) return;

        // 支持点击整张卡片观看，而不仅限于播放按钮
        const btn = videoCard.querySelector('.video-play-btn') || e.target.closest('.video-play-btn');
        if (!btn) return;

        e.preventDefault();
        e.stopPropagation();

        const videoId = btn.dataset.videoId;
        const title = btn.dataset.title || videoCard.querySelector('.video-title')?.textContent || '学习视频';
        if (!videoId) {
            console.warn('未找到视频ID(data-video-id)');
            return;
        }
        this.playVideo(videoId, title);
    });
}

// 绑定搜索和筛选功能
ModuleLoader.prototype.bindResourceFilters = function () {
    // 搜索功能
    const searchInput = document.getElementById('resource-search');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            this.filterResources(term);
        });
    }

    // 筛选按钮
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.filter;
            this.filterByType(filter);
        });
    });
}

// 绑定返回按钮（使用事件委托，支持动态加载）
ModuleLoader.prototype.bindBackButton = function () {
    // 使用事件委托，在文档级别监听点击事件
    // 这样即使按钮还没渲染，也能正常工作
    document.addEventListener('click', (e) => {
        const backBtn = e.target.closest('.back-to-learning-btn');
        if (backBtn) {
            e.preventDefault();
            e.stopPropagation();
            console.log('点击了返回学习赋能按钮');
            
            const event = new CustomEvent('moduleSwitch', {
                detail: { moduleId: 'learning' }
            });
            document.dispatchEvent(event);
        }
    }, { once: false });
}

// 播放视频
ModuleLoader.prototype.playVideo = function (videoId, title) {
    const safeTitle = title || videoId || '学习视频';
    const videoSrc = `assets/videos/${videoId}`;
    const modalHtml = `
        <div class="modal-overlay">
            <div class="modal-content">
                <div class="modal-header">
                    <h5>${safeTitle}</h5>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="video-wrapper">
                        <video controls autoplay playsinline
                               style="position:absolute; top:0; left:0; width:100%; height:100%;">
                            <source src="${videoSrc}" type="video/mp4">
                            您的浏览器不支持 video 标签，请尝试使用最新版浏览器。
                        </video>
                    </div>
                </div>
            </div>
        </div>
    `;

    const modal = document.createElement('div');
    modal.innerHTML = modalHtml;
    document.body.appendChild(modal);

    // 绑定关闭事件
    const close = () => {
        const video = modal.querySelector('video');
        if (video) {
            try { video.pause(); } catch (e) {}
        }
        document.body.removeChild(modal);
    };
    modal.querySelector('.modal-close').addEventListener('click', close);

    modal.querySelector('.modal-overlay').addEventListener('click', (e) => {
        if (e.target === modal.querySelector('.modal-overlay')) {
            close();
        }
    });
}

// 过滤资源
ModuleLoader.prototype.filterResources = function (term) {
    // 过滤PDF
    document.querySelectorAll('.pdf-item').forEach(item => {
        const title = item.querySelector('.pdf-title').textContent.toLowerCase();
        const visible = title.includes(term);
        item.style.display = visible ? '' : 'none';
    });

    // 过滤视频
    document.querySelectorAll('.video-card').forEach(card => {
        const title = card.querySelector('.video-title').textContent.toLowerCase();
        const visible = title.includes(term);
        card.style.display = visible ? '' : 'none';
    });
}

// 按类型筛选
ModuleLoader.prototype.filterByType = function (type) {
    console.log(`按类型筛选: ${type}`);
    // 这里可以添加具体的筛选逻辑
}

// 显示错误
ModuleLoader.prototype.showError = function (message) {
    const alert = document.createElement('div');
    alert.className = 'alert alert-danger';
    alert.innerHTML = `
            <i class="fas fa-exclamation-triangle"></i>
            <span>${message}</span>
        `;
    alert.style.position = 'fixed';
    alert.style.top = '20px';
    alert.style.right = '20px';
    alert.style.zIndex = '1000';

    document.body.appendChild(alert);
    setTimeout(() => document.body.removeChild(alert), 3000);
}

// 更新导航状态
ModuleLoader.prototype.updateNavigation = function (moduleId) {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.section === moduleId) {
            item.classList.add('active');
        }
    });
}

// 手风琴加载
ModuleLoader.prototype.bindPdfPreview = function () {
    document.addEventListener('click', (e) => {
        // 处理章节的预览按钮
        if (e.target.closest('.preview-btn')) {
            e.preventDefault();
            e.stopPropagation(); // 防止触发手风琴点击

            const btn = e.target.closest('.preview-btn');
            const pdfFile = btn.dataset.pdf;
            const title = btn.dataset.title;
            this.showPdfPreview(pdfFile, title);
        }

        // 处理原有的预览按钮（如果还有的话）
        if (e.target.closest('.preview-pdf')) {
            e.preventDefault();
            const btn = e.target.closest('.preview-pdf');
            const pdfFile = btn.dataset.pdf;
            const title = btn.dataset.title;
            this.showPdfPreview(pdfFile, title);
        }
    });
}

// 添加 showPdfPreview 方法
ModuleLoader.prototype.showPdfPreview = function (pdfFile, title) {
    const fullPdfPath = pdfFile?.startsWith('http') ? pdfFile : (pdfFile?.startsWith('/') ? pdfFile : `/${pdfFile}`);
    const safeTitle = title || 'PDF预览';
    const modalHtml = `
        <div class="modal-overlay" id="pdf-preview-modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h5>${safeTitle}</h5>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="pdf-preview-container">
                        <div class="pdf-loading">
                            <div class="loading"></div>
                            <p>正在加载PDF...</p>
                        </div>
                        <iframe src="${fullPdfPath}" 
                                style="width:100%; height:500px;" 
                                frameborder="0"></iframe>
                    </div>
                    <div class="pdf-actions mt-3">
                        <a href="${fullPdfPath}" download="${safeTitle}.pdf" class="btn btn-primary">
                            <i class="fas fa-download"></i> 下载PDF
                        </a>
                        <button class="btn btn-outline-secondary close-pdf-btn">关闭预览</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    const modal = document.createElement('div');
    modal.innerHTML = modalHtml;
    document.body.appendChild(modal);

    // 显示模态框
    setTimeout(() => {
        modal.querySelector('.modal-overlay').classList.add('show');
    }, 10);

    // 绑定关闭事件
    const closeModal = () => {
        modal.querySelector('.modal-overlay').classList.remove('show');
        setTimeout(() => {
            if (modal.parentNode) {
                modal.parentNode.removeChild(modal);
            }
        }, 300);
    };

    modal.querySelector('.modal-close').addEventListener('click', closeModal);
    modal.querySelector('.close-pdf-btn').addEventListener('click', closeModal);
    modal.querySelector('.modal-overlay').addEventListener('click', (e) => {
        if (e.target === modal.querySelector('.modal-overlay')) {
            closeModal();
        }
    });
}

// 修改 filterResources 方法，支持新的目录结构
ModuleLoader.prototype.filterResources = function (term) {
    if (!term || term.trim() === '') {
        // 清空搜索时显示所有章节
        document.querySelectorAll('.chapter-item').forEach(item => {
            item.style.display = '';
        });
        return;
    }

    // 过滤章节
    const chapterItems = document.querySelectorAll('.chapter-item');
    let foundAny = false;

    chapterItems.forEach(item => {
        const titleElement = item.querySelector('.chapter-title');
        const title = titleElement ? titleElement.textContent.toLowerCase() : '';

        if (title.includes(term.toLowerCase())) {
            item.style.display = '';
            foundAny = true;

            // 展开包含匹配项的父目录
            const unitItem = item.closest('.unit-item');
            const gradeItem = item.closest('.grade-item');

            if (unitItem) {
                unitItem.classList.add('active');
                const unitHeader = unitItem.querySelector('.unit-header');
                if (unitHeader) unitHeader.classList.add('open');
            }

            if (gradeItem) {
                gradeItem.classList.add('active');
                const gradeHeader = gradeItem.querySelector('.grade-header');
                if (gradeHeader) gradeHeader.classList.add('open');
            }
        } else {
            item.style.display = 'none';
        }
    });

    // 如果没有搜索结果，显示提示
    if (!foundAny && term) {
        this.showNoResults(term);
    }
}

// 添加显示无结果的方法
ModuleLoader.prototype.showNoResults = function (searchTerm) {
    // 可以在这里添加无结果提示
    console.log(`没有找到包含"${searchTerm}"的资源`);
}

// 手风琴初始化（保留用于向后兼容，但主要逻辑已在 initAccordionInteractions 中）
function initNestedAccordion() {
    // 这个函数现在由 ModuleLoader.prototype.initAccordionInteractions 处理
    // 保留此函数以保持向后兼容性
    console.log('initNestedAccordion called');
}

// 初始化
document.addEventListener('DOMContentLoaded', function () {
    initNestedAccordion();
});