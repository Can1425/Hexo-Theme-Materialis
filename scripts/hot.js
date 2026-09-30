// scripts/hot.js — 生成「热门文章」独立页面
hexo.extend.generator.register('hot', function (locals) {
    const theme = hexo.theme.config || {};
    if (theme.hot_page && theme.hot_page.enable === false) return;

    return {
        path: 'hot/index.html',
        layout: ['hot'],
        data: {
            title: (theme.hot_page && theme.hot_page.title) || '热门文章',
            type: 'hot',
            layout: 'hot',
            __hot: true
        }
    };
});
