import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminLostItems } from './admin-lost-items';

describe('AdminLostItems', () => {
  let component: AdminLostItems;
  let fixture: ComponentFixture<AdminLostItems>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminLostItems]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminLostItems);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
