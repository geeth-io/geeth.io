import { Component, input } from '@angular/core';

/** A picture of each part of the ERP, drawn with the theme's own components and sample data. */
@Component({
  selector: 'gio-sample',
  template: `
    <figure class="sample">
      <div class="gt-frame">
        <div class="gt-frame-bar"><i></i><i></i><i></i><span>{{ title() }}</span></div>
        <div class="gt-frame-body">
          @switch (area()) {
            @case ('finance') {
              <div class="gt-table-scroll"><table class="gt-table">
                <thead><tr><th>Date</th><th>Where</th><th>Amount</th><th>Bank</th></tr></thead>
                <tbody>
                  <tr><td>May 12</td><td>Lakeshore Fuel</td><td>$58.20</td><td><span class="gt-status gt-available">Matched</span></td></tr>
                  <tr><td>May 14</td><td>Third Ward Print</td><td>$240.00</td><td><span class="gt-status gt-available">Matched</span></td></tr>
                  <tr><td>May 28</td><td>Badger Office Supply</td><td>$312.40</td><td><span class="gt-status">No receipt</span></td></tr>
                </tbody>
              </table></div>
            }
            @case ('accounting') {
              <div class="gt-split tight">
                <ul class="gt-bars"><li style="--gt-part: 88"><span>Income</span><b>$84,200</b></li><li style="--gt-part: 46"><span>Wages</span><b>$44,100</b></li><li style="--gt-part: 22"><span>Goods</span><b>$21,300</b></li><li style="--gt-part: 9"><span>Rent</span><b>$8,600</b></li></ul>
                <div class="gt-ring" style="--gt-part: 82" role="img" aria-label="May is 82% closed"><b>82%</b></div>
              </div>
            }
            @case ('payroll') {
              <div class="gt-table-scroll"><table class="gt-table">
                <thead><tr><th>May</th><th>Amount</th><th>Why</th></tr></thead>
                <tbody>
                  <tr><td>Basic salary</td><td>₹60,000</td><td>Contract</td></tr>
                  <tr><td>House rent allowance</td><td>₹24,000</td><td>40% of basic</td></tr>
                  <tr><td>Provident fund</td><td>−₹7,200</td><td>12% of basic</td></tr>
                  <tr><td>Income tax</td><td>−₹4,300</td><td>Taken at source</td></tr>
                  <tr><td><strong>Net pay</strong></td><td><strong>₹72,500</strong></td><td>May 31</td></tr>
                </tbody>
              </table></div>
            }
            @case ('hrms') {
              <ul class="gt-tree"><li><span>Asha, director</span><ul><li><span>Ben, sales</span></li><li><span>Chen, operations</span></li><li><span>Dana, finance</span></li></ul></li></ul>
            }
            @case ('supply-chain') {
              <ul class="gt-bars"><li style="--gt-part: 72"><span>Frames</span><b>36 days left</b></li><li style="--gt-part: 44"><span>Wheels</span><b>22 days left</b></li><li style="--gt-part: 8"><span>Brakes</span><b>4 days left</b></li></ul>
              <p class="gt-callout">Brakes need 10 days to arrive. An order for 200 is ready for you to check.</p>
            }
            @case ('crm') {
              <div class="gt-board">
                <section><h3>New</h3><article>Lakeview Bakery<br />$4,800</article></section>
                <section><h3>Quote sent</h3><article>Third Ward Cycles<br />$12,500</article><article>Bay View Dental<br />$7,200</article></section>
                <section><h3>Won</h3><article>Walker’s Point Cafe<br />$3,100</article></section>
              </div>
            }
            @case ('projects') {
              <div class="gt-board">
                <section><h3>Next</h3><article>Label printer</article><article>Count page</article></section>
                <section><h3>Doing</h3><article>Receiving page<br />6 of 10 hours</article></section>
                <section><h3>Done</h3><article>Supplier list<br />8 hours</article></section>
              </div>
            }
            @case ('devops') {
              <ol class="gt-pipe"><li class="gt-good">Cloud</li><li class="gt-good">Keys</li><li class="gt-good">Plan</li><li aria-current="step">Cost</li><li>Launch</li></ol>
              <ol class="gt-timeline"><li><time datetime="09:40">9:40</time><p>Keys checked. They may do what the launch needs, and no more.</p></li><li><time datetime="09:42">9:42</time><p>Small plan chosen: one app, one database.</p></li></ol>
            }
          }
        </div>
      </div>
      <figcaption class="gt-note">{{ note() }}</figcaption>
    </figure>
  `,
})
export class Sample {
  readonly area = input.required<string>();
  readonly title = input.required<string>();
  readonly note = input('A drawing with sample data, not a screenshot.');
}
