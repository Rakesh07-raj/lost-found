import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminFoundItems } from './admin-found-items';

describe('AdminFoundItems', () => {
  let component: AdminFoundItems;
  let fixture: ComponentFixture<AdminFoundItems>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminFoundItems]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminFoundItems);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
