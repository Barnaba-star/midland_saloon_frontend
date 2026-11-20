import { Directive, TemplateRef, ViewContainerRef, effect, inject, input } from '@angular/core';
import { ScreenAccess } from './screen-access';

/**
 * Shows the element only when the signed-in user's roles may see it
 * (Settings > Muonekano):
 *   <button *appCan="'btn.staff.delete'" ...>Futa</button>
 * Keys are listed in the backend's seed/ScreenFeatures.json.
 */
@Directive({ selector: '[appCan]', standalone: true })
export class ScreenCanDirective {
  readonly appCan = input.required<string>();
  private tpl = inject(TemplateRef<unknown>);
  private vcr = inject(ViewContainerRef);
  private access = inject(ScreenAccess);
  private shown = false;

  constructor() {
    effect(() => {
      const ok = this.access.see(this.appCan());
      if (ok && !this.shown) {
        this.vcr.createEmbeddedView(this.tpl);
        this.shown = true;
      } else if (!ok && this.shown) {
        this.vcr.clear();
        this.shown = false;
      }
    });
  }
}
