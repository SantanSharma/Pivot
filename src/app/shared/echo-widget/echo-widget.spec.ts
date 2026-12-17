import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { EchoWidget } from './echo-widget';
import { SSO_AUTH_CONFIG } from '../../core/auth';

describe('EchoWidget', () => {
  let component: EchoWidget;
  let fixture: ComponentFixture<EchoWidget>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EchoWidget],
      providers: [
        provideHttpClient(),
        {
          provide: SSO_AUTH_CONFIG,
          useValue: {
            loginTerminalUrl: 'https://login.example.test',
            currentAppUrl: 'https://pivot.example.test',
            tokenStorageKey: 'pivot_auth_token_test',
            userStorageKey: 'pivot_auth_user_test',
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EchoWidget);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
