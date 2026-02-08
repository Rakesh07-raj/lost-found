import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LostItemDetail } from './lost-item-detail';

describe('LostItemDetail', () => {
  let component: LostItemDetail;
  let fixture: ComponentFixture<LostItemDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LostItemDetail]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LostItemDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
