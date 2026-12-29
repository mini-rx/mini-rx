import { defineConfig } from 'cypress';
import { nxE2EPreset } from '@nx/cypress/plugins/cypress-preset';

export default defineConfig({
    video: true,
    chromeWebSecurity: false,
    modifyObstructiveCode: false,
    videosFolder: '../../dist/cypress/apps/mini-rx-angular-demo-e2e/videos',
    screenshotsFolder: '../../dist/cypress/apps/mini-rx-angular-demo-e2e/screenshots',
    e2e: {
        ...nxE2EPreset(__dirname, {
            webServerCommands: {
                default: 'npx nx run mini-rx-angular-demo:serve:development',
                production: 'npx nx run mini-rx-angular-demo:serve:production',
            },
        }),
        specPattern: 'src/integration/**/*.spec.ts',
        supportFile: 'src/support/index.ts',
        fixturesFolder: 'src/fixtures',
    },
});
