import { Injectable } from "@nestjs/common";
import { BOOKS, CITIES, DEMO_START_CITY_ID, GENERALS, ITEMS, PRICE_CURVE } from "@sdc/content";

@Injectable()
export class ContentService {
  readonly books = BOOKS;
  readonly generals = GENERALS;
  readonly items = ITEMS;
  readonly cities = CITIES;
  readonly priceCurve = PRICE_CURVE;
  readonly startCityId = DEMO_START_CITY_ID;

  getBook(id: string) {
    return this.books.find((book) => book.id === id);
  }

  getGeneral(id: string) {
    return this.generals.find((general) => general.id === id);
  }

  getCity(id: string) {
    return this.cities.find((city) => city.id === id);
  }
}
