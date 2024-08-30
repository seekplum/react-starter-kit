const path = require('node:path');
const rspack = require('@rspack/core');
const packageJson = require('./package.json');

const projectName = packageJson.name;

function pack(env, argv) {
    return {
        context: __dirname,
        output: {
            clean: true,
            publicPath: '/',
            filename: argv.mode === 'development' ? '[name].js' : '[name].[chunkhash].js',
            chunkFilename: '[name].[chunkhash].js',
            // assetModuleFilename: 'images/[hash][ext][query]',
        },
        entry: './src/index.tsx',
        devtool: argv.mode === 'development' ? 'eval-source-map' : false,
        module: {
            rules: [
                {
                    // js, ts, jsx, tsx
                    test: /\.[jt]sx?$/,
                    exclude: /node_modules/,
                    loader: 'builtin:swc-loader',
                    options: {
                        jsc: {
                            parser: {
                                syntax: 'typescript',
                                jsx: true,
                                tsx: true,
                                dynamicImport: false,
                                privateMethod: false,
                                functionBind: false,
                                exportDefaultFrom: false,
                                exportNamespaceFrom: false,
                                decorators: true,
                                decoratorsBeforeExport: true,
                                topLevelAwait: false,
                                importMeta: false,
                            },
                            transform: {
                                legacyDecorator: true,
                            },
                            target: 'es2015',
                            loose: false,
                            externalHelpers: false,
                            // Requires v1.2.50 or upper and requires target to be es2016 or upper.
                            keepClassNames: false,
                        },
                    },
                },
                {
                    // sass, scss
                    test: /\.s[ac]ss$/,
                    type: 'css/module',
                    loader: 'sass-loader',
                },
                {
                    // css in node_modules
                    test: /\.css$/,
                    type: 'css',
                },
                {
                    test: /\.(svg|ttf|woff2?)$/,
                    type: 'asset/resource',
                },
                {
                    test: /\.(png|gif|jp(e*)g)$/,
                    type: 'asset/resource',
                    include: path.join(__dirname, 'src/images'),
                },
            ],
        },

        resolve: {
            // Add '.ts' and '.tsx' as resolvable extensions.
            extensions: ['.ts', '.tsx', '.js', '.json', '.template'],

            alias: Object.assign({
                // 'mz-react-components': mzComp,
                '~': path.resolve(__dirname, './src'),
            }),
        },

        plugins: [
            new rspack.DefinePlugin({
                'process.env.NODE_ENV':
                    argv.mode === 'production' ? '"production"' : '"development"',
                '__MOCK__': env && env.mock ? 'true' : 'false',
                '__PROJECT_NAME__': JSON.stringify(projectName),
            }),
            // Auto generate entry html
            new rspack.HtmlRspackPlugin({
                title: 'react-starter-kit',
                template: './src/index.html.ejs',
                favicon: './src/images/favicon.png',
            }),

            new rspack.SwcCssMinimizerRspackPlugin({
                filename: '[name].[chunkhash].css',
                chunkFilename: '[id].[chunkhash].css',
            }),
        ],

        optimization: {
            minimize: true,
            minimizer: [
                new rspack.SwcJsMinimizerRspackPlugin({
                    minifier: 'tenser',
                }),
            ],
            splitChunks: {
                chunks: 'async',
                minSize: 30000,
                minChunks: 1,
                maxAsyncRequests: 5,
                maxInitialRequests: 3,
                name: false,
                cacheGroups: {
                    vendors: {
                        name: 'vendors',
                        enforce: true,
                        test: /[/\\]node_modules[/\\]/,
                        priority: 1,
                        chunks: 'all',
                    },
                },
            },
        },

        devServer: {
            historyApiFallback: true,
            port: 8136,
            allowedHosts: ['all'],
            proxy: {
                '/api': {
                    target: process.env.BACKEND_WEB || 'http://localhost:8131',
                    // pathRewrite: { '^/api': '' },
                    changeOrigin: true,
                },
            },
        },
    };
}

module.exports = pack;
