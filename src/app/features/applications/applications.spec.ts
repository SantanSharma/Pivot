import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { Applications } from './applications';
import { SSO_AUTH_CONFIG } from '../../core/auth';

describe('Applications', () => {
  let component: Applications;
  let fixture: ComponentFixture<Applications>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Applications],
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

    fixture = TestBed.createComponent(Applications);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
