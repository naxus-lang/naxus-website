import { mergeApplicationConfig } from '@angular/core';
import { bootstrapApplication, BootstrapContext } from '@angular/platform-browser';
import { provideServerRendering, RenderMode, withRoutes } from '@angular/ssr';
import { Shell, config } from './shell';

export default (context: BootstrapContext) =>
  bootstrapApplication(
    Shell,
    mergeApplicationConfig(config, {
      providers: [
        provideServerRendering(withRoutes([{ path: '**', renderMode: RenderMode.Prerender }])),
      ],
    }),
    context,
  );
