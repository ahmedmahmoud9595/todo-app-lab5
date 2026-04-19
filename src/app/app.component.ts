import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  standalone: false,
  styleUrl: './app.component.css',
  host: {
    class: 'flex flex-col min-h-screen',
  },
})
export class App {
  protected readonly title = signal('first-angular-project');
}
