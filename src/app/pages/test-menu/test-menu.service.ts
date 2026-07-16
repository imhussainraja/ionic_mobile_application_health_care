import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { GlobalHttpService } from '../../shared/services/global-http.service';
import { StandardTestRatesResponse } from '../test-rate-calculator/models/standard-test-rate.model';

@Injectable()
export class TestMenuService {
  private readonly standardTestRatesEndpoint = '/testratecalculator/standardtestrates';
  private readonly basicAuthUsername = 'limitedAdministrator';
  private readonly basicAuthPassword = 'limitedAdministratorAppKey';

  constructor(private readonly httpService: GlobalHttpService) {}

  getTests(): Promise<StandardTestRatesResponse> {
    return firstValueFrom(
      this.httpService.get<StandardTestRatesResponse>(this.standardTestRatesEndpoint, {
        headers: {
          Authorization: this.createBasicAuthorizationHeader(),
        },
        useDefaultBearer: false,
      })
    );
  }

  private createBasicAuthorizationHeader(): string {
    return `Basic ${btoa(`${this.basicAuthUsername}:${this.basicAuthPassword}`)}`;
  }
}
