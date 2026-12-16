import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FooterComponent } from '../footer/footer.component';
import { SeoService } from '../shared/seo.service';

@Component({
    selector: 'app-about',
    standalone: true,
    imports: [FooterComponent, RouterLink],
    templateUrl: './about.component.html',
    styleUrl: './about.component.scss'
})
export class AboutComponent {

    constructor() {
        inject(SeoService).set({
            title: 'About API Maker – the Open Source Backend',
            description: 'The story of API Maker: started by SAVA Info Systems on 9 June 2019, used on our own client projects since 2021, '
                + 'and open source today.',
            path: '/about',
            crumbs: [{ name: 'About', path: '/about' }],
        });
    }

}
