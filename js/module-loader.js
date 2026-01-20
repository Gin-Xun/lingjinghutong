// 模块加载器
class ModuleLoader {
    constructor() {
        this.modules = {
            'core': '核心基础模块',
            'competition': '竞赛服务模块',
            'learning': '学习赋能模块',
            'interaction': '互动交流模块',
            'support': '辅助支持模块',
            'learning-resources': '学习资源页面' // 保留文档1新增的学习资源页面模块
        };
        
        this.currentModule = 'core';
        this.init();
    }
    
    init() {
        // 监听模块切换事件
        document.addEventListener('moduleSwitch', (event) => {
            this.switchModule(event.detail.moduleId);
        });
        
        // 监听模块加载完成事件
        document.addEventListener('moduleLoaded', (event) => {
            this.onModuleLoaded(event.detail.moduleId);
        });
        // 监听资源页面请求事件（保留文档1新增的事件监听）
        document.addEventListener('resources:open', (event) => {
            this.openResourcesPage(event.detail.category);
        });
    }
    
    switchModule(moduleId) {
        if (this.modules[moduleId]) {
            this.currentModule = moduleId;
            console.log(`切换到模块: ${this.modules[moduleId]}`);
            // 如果是资源页面，特殊处理（保留文档1新增的资源页面切换逻辑）
            if (moduleId === 'learning-resources') {
                this.loadResourcesPage();
            }
        } else {
            console.warn(`未知模块: ${moduleId}`);
        }
    }
    
    onModuleLoaded(moduleId) {
        // 模块特定的初始化代码
        switch(moduleId) {
            case 'competition':
                this.initCompetitionModule();
                break;
            case 'learning':
                this.initLearningModule();
                break;
            case 'interaction':
                this.initInteractionModule();
                break;
            case 'learning-resources': // 保留文档1新增的学习资源模块初始化分支
                this.initResourcesModule();
                break;
            case 'support': // 保留文档1新增的辅助支持模块初始化分支
                this.initSupportPage();
                break;
            default:
                // 通用模块初始化
                break;
        }
    }
    
    initCompetitionModule() {
        console.log('初始化竞赛服务模块');
        // 这里可以添加竞赛模块特定的初始化代码（保留文档2的注释，同时兼容文档1的方法体）
    }
    
    initLearningModule() {
        console.log('初始化学习赋能模块');
        // 这里可以添加学习模块特定的初始化代码（保留文档2的注释）
        // 绑定基础资源查看按钮（保留文档1新增的资源按钮绑定逻辑）
        this.bindResourceViewButtons();
    }
    
    initInteractionModule() {
        console.log('初始化互动交流模块');
        // 这里可以添加互动模块特定的初始化代码（保留文档2的注释，同时兼容文档1的方法体）
    }

    // 保留文档1新增的辅助支持模块初始化方法
    initSupportModule() {
        console.log('初始化辅助信息模块');
        // 辅助信息特定的初始化代码
    }
    
    // 获取当前模块信息
    getCurrentModule() {
        return {
            id: this.currentModule,
            name: this.modules[this.currentModule]
        };
    }
}
// 创建模块加载器实例
const moduleLoader = new ModuleLoader();
// 将实例暴露到全局，以便 main.js 可以访问
window.moduleLoader = moduleLoader;
// 保留文档1新增的默认导出语句（确保模块可被外部引用）
export default ModuleLoader;