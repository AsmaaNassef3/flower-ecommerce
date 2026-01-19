import { Component, inject, OnInit, signal, WritableSignal } from '@angular/core';
import { StatisticsService } from '../../core/services/statistics/statistics.service';
import { Statistic } from '../../shared/interfaces/statistics/get-statistics';
import { CommonModule } from '@angular/common';
import { LowStockProduct, TopSellingProduct } from '../../shared/interfaces/productdtatistics/productstatistics';
import { DailyRevenue, OrdersByStatus } from '../../shared/interfaces/orderstatistics/orderstatistics';
import { NgApexchartsModule } from 'ng-apexcharts';
import { AnimateOnScrollDirective } from '../../shared/directives/animate-on-scroll.directive.ts.directive'; // ✅ Add this
import {
  ApexChart,
  ApexDataLabels,
  ApexFill,
  ApexStroke,
  ApexXAxis,
  ApexTooltip,
  ApexLegend,
  ApexGrid
} from 'ng-apexcharts';

export type ChartOptions = {
  series: any[];
  chart: ApexChart;
  labels: string[];
  colors: string[];
  dataLabels: ApexDataLabels;
  legend: ApexLegend;
  fill: ApexFill;
  stroke: ApexStroke;
  xaxis: ApexXAxis;
  tooltip: ApexTooltip;
  grid: ApexGrid;
};

@Component({
  selector: 'app-statistics',
  standalone: true,
  imports: [CommonModule, NgApexchartsModule, AnimateOnScrollDirective],
  templateUrl: './statistics.component.html',
  styleUrls: ['./statistics.component.scss']
})
export class StatisticsComponent implements OnInit {

  private readonly statisticsService = inject(StatisticsService);

  categoryData: WritableSignal<Statistic[]> = signal([]);
  TopProducts: WritableSignal<TopSellingProduct[]> = signal([]);
  lowStock: WritableSignal<LowStockProduct[]> = signal([]);
  orderStatus: WritableSignal<OrdersByStatus[]> = signal([]);
  dailyrevenue: WritableSignal<DailyRevenue[]> = signal([]);
  monthlyRevenue: WritableSignal<DailyRevenue[]> = signal([]);

  statisticsData: any;
  ordersStatusChart!: ChartOptions;
  monthlyRevenueChart!: ChartOptions;

  ngOnInit(): void {
    this.getAllStatistics();
    this.getCategoryStatistics();
    this.getProductStatistics();
    this.getOrderStatistics();
  }

  getAllStatistics() {
    this.statisticsService.getAllStatistics().subscribe({
      next: (res) => this.statisticsData = res.statistics,
      error: (err) => console.error('Error fetching statistics:', err)
    });
  }

  getCategoryStatistics() {
    this.statisticsService.getCategoryStatistics().subscribe({
      next: (res) => this.categoryData.set(res.statistics),
      error: (err) => console.error('Error fetching categories:', err)
    });
  }

  getProductStatistics() {
    this.statisticsService.getProductStatistics().subscribe({
      next: (res) => {
        this.TopProducts.set(res.statistics.topSellingProducts);
        this.lowStock.set(res.statistics.lowStockProducts);
      },
      error: (err) => console.error('Error fetching products:', err)
    });
  }

  getOrderStatistics() {
    this.statisticsService.getOrderStatistics().subscribe({
      next: (res) => {
        this.orderStatus.set(res.statistics.ordersByStatus);
        this.monthlyRevenue.set(res.statistics.monthlyRevenue);

        // --- 1. Orders Status Chart (Donut) - Mixed Colors ---
        const status = this.orderStatus();
        const labels = status.map(s => s._id || 'Unknown');
        const series = status.map(s => s.count);

        // Mixed colors: Rose + Purple + Blue + Green + Orange
        const mixedColors = ['#e11d48', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b'];

        this.ordersStatusChart = {
          series: series,
          chart: {
            type: 'donut',
            height: 320,
            fontFamily: 'inherit',
            animations: {
              enabled: true,
              speed: 800
            }
          },
          labels: labels,
          colors: mixedColors,
          legend: {
            position: 'bottom',
            fontSize: '14px',
            fontWeight: 500
          },
          dataLabels: {
            enabled: true,
            style: {
              fontSize: '12px',
              fontWeight: 'bold'
            }
          },
          fill: {
            type: 'gradient'
          },
          stroke: {
            show: true,
            colors: ['#fff'],
            width: 2
          },
          xaxis: {
            categories: []
          },
          tooltip: {
            enabled: true,
            y: {
              formatter: (val) => `${val} orders`
            }
          },
          grid: {
            show: false
          }
        };

        // --- 2. Monthly Revenue Chart (Area) - Rose Theme ---
        const monthly = this.monthlyRevenue().sort((a, b) => a._id.localeCompare(b._id));

        this.monthlyRevenueChart = {
          series: [{
            name: 'Revenue',
            data: monthly.map(m => m.revenue)
          }],
          chart: {
            type: 'area',
            height: 320,
            toolbar: { show: false },
            fontFamily: 'inherit',
            animations: {
              enabled: true,
              speed: 800
            }
          },
          xaxis: {
            categories: monthly.map(m => m._id),
            labels: {
              style: {
                colors: '#64748b',
                fontSize: '12px'
              }
            },
            axisBorder: { show: false },
            axisTicks: { show: false }
          },
          stroke: {
            curve: 'smooth',
            width: 3,
            colors: ['#e11d48']
          },
          fill: {
            type: 'gradient',
            gradient: {
              shade: 'light',
              type: 'vertical',
              shadeIntensity: 0.5,
              gradientToColors: ['#ffe4e6'],
              inverseColors: false,
              opacityFrom: 0.7,
              opacityTo: 0.1,
              stops: [0, 100]
            }
          },
          dataLabels: {
            enabled: false
          },
          legend: {
            show: false
          },
          tooltip: {
            enabled: true,
            theme: 'light',
            y: {
              formatter: (val) => `${val} EGP`
            }
          },
          colors: ['#e11d48'],
          labels: [],
          grid: {
            borderColor: '#f1f5f9',
            strokeDashArray: 4
          }
        };
      },
      error: (err) => console.error('Error fetching order statistics:', err)
    });
  }

  totalMonthlyRevenue(): number {
    return this.monthlyRevenue().reduce((acc, m) => acc + m.revenue, 0);
  }

  averageMonthlyRevenue(): number {
    const data = this.monthlyRevenue();
    return data.length ? this.totalMonthlyRevenue() / data.length : 0;
  }
}
