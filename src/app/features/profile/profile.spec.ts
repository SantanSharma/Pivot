import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Profile } from './profile';
import { SSO_AUTH_CONFIG } from '../../core/auth';

describe('Profile', () => {
  let component: Profile;
  let fixture: ComponentFixture<Profile>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Profile],
      providers: [
        provideRouter([]),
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

    fixture = TestBed.createComponent(Profile);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
