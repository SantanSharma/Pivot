import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EchoWidget } from './echo-widget';

describe('EchoWidget', () => {
  let component: EchoWidget;
  let fixture: ComponentFixture<EchoWidget>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EchoWidget],
    }).compileComponents();

    fixture = TestBed.createComponent(EchoWidget);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
