import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuickAddDrawer } from './quick-add-drawer';
import { ApplicationsStore } from '../../core/data/applications.store';

describe('QuickAddDrawer', () => {
  let component: QuickAddDrawer;
  let fixture: ComponentFixture<QuickAddDrawer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuickAddDrawer],
    }).compileComponents();

    fixture = TestBed.createComponent(QuickAddDrawer);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('adds an application and closes on "Save & Close"', () => {
    const store = TestBed.inject(ApplicationsStore);
    const before = store.applications().length;
    component.open();
    component.company = 'Acme Corp';

    component.save(true);

    expect(store.applications().length).toBe(before + 1);
    expect(component.isOpen()).toBe(false);
  });

  it('adds an application but stays open on "Save & Add Another", clearing the form', () => {
    const store = TestBed.inject(ApplicationsStore);
    const before = store.applications().length;
    component.open();
    component.company = 'Globex Corp';

    component.save(false);

    expect(store.applications().length).toBe(before + 1);
    expect(component.isOpen()).toBe(true);
    expect(component.company).toBe('');
  });

  it('does not add an application when the required company name is blank', () => {
    const store = TestBed.inject(ApplicationsStore);
    const before = store.applications().length;
    component.open();
    component.company = '   ';

    component.save(true);

    expect(store.applications().length).toBe(before);
  });
});
