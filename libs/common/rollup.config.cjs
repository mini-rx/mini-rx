const { withNx } = require('@nx/rollup/with-nx');

// These options were migrated by @nx/rollup:convert-to-inferred from project.json
const options = {
    outputPath: '../../dist/libs/common',
    main: './src/index.ts',
    tsConfig: './tsconfig.lib.json',
    project: './package.json',
    format: ['esm', 'cjs'],
    globals: [
        {
            global: 'Rx',
            moduleId: 'rxjs',
        },
        {
            global: 'Rx',
            moduleId: 'rxjs/operators',
        },
    ],
    assets: [
        {
            glob: 'libs/common/README.md',
            input: '.',
            output: '.',
        },
    ],
};

const config = withNx(options, {
    // Provide additional rollup configuration here. See: https://rollupjs.org/configuration-options
    // e.g.
    // output: { sourcemap: true },
});

module.exports = config;
