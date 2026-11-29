import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class IconService {
  private readonly base = '/icons/';

  get(name: string): string {
    return `${this.base}${name}.svg`;
  }
}
