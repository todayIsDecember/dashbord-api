import { Container, ContainerModule } from 'inversify';
import { App } from './app.js';
export declare const appBindings: ContainerModule;
export interface IBootstrapReturn {
    app: App;
    appContainer: Container;
}
export declare const app: App, appContainer: Container;
//# sourceMappingURL=main.d.ts.map