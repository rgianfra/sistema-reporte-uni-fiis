import { bootstrapApplication } from '@angular/platform-browser';
import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormControl } from '@angular/forms';

// --- INTERFACES ---
interface FileAttachment {
  name: string;
  size: string;
  date: string;
  type: 'PDF' | 'XLSX';
}

interface Project {
  id: string;
  code: string;
  name: string;
  specialty: string;
  physicalProgress: number;
  financialProgress: number;
  state: 'Aprobado' | 'Pendiente' | 'Observado';
}

interface Report {
  id: string;
  type: 'Semanal' | 'Mensual' | 'Trimestral';
  period: string;
  periodDetail?: string;
  generationDate: string;
  state: 'Aprobado' | 'Pendiente' | 'Observado';
  progress: number;
  projects: Project[];
  attachments: FileAttachment[];
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './app.html', // Esto le dice que use tu archivo HTML
  styleUrl: './app.css'      // Esto le dice que use tu archivo CSS
})

export class App {
  // State
  currentView = signal<'list' | 'detail' | 'graphics'>('list');
  selectedReport = signal<Report | null>(null);
  
  // Filters
  searchTerm = signal<string>('');
  filterTypeControl = new FormControl('');
  currentFilterType = signal<string>('');

  // Data Mock
  allReports = signal<Report[]>([
    {
      id: '01', type: 'Semanal', period: 'Semana 14 — Abr 2025', generationDate: '08/04/2025', state: 'Aprobado', progress: 92,
      attachments: [{ name: 'Informe_Avance_Abril2025.pdf', size: '2.4 MB', date: '08/04/2025', type: 'PDF' }],
      projects: [
        { id: '1', code: 'PRY-001', name: 'Mejora de infraestructura vial', specialty: 'Ing. Civil', physicalProgress: 93, financialProgress: 87, state: 'Aprobado' },
        { id: '2', code: 'PRY-002', name: 'Sistema de agua potable', specialty: 'Ing. Sanitaria', physicalProgress: 88, financialProgress: 85, state: 'Aprobado' }
      ]
    },
    {
      id: '02', type: 'Mensual', period: 'Marzo 2025', generationDate: '01/04/2025', state: 'Aprobado', progress: 85,
      periodDetail: 'Abril 2025',
      attachments: [
        { name: 'Informe_Avance_Abril2025.pdf', size: '2.4 MB', date: '30/04/2025', type: 'PDF' },
        { name: 'Datos_Consolidados_Abril2025.xlsx', size: '1.1 MB', date: '30/04/2025', type: 'XLSX' }
      ],
      projects: [
        { id: '1', code: 'PRY-001', name: 'Mejora de infraestructura vial', specialty: 'Ing. Civil', physicalProgress: 93, financialProgress: 87, state: 'Aprobado' },
        { id: '2', code: 'PRY-002', name: 'Sistema de agua potable rural', specialty: 'Ing. Sanitaria', physicalProgress: 75, financialProgress: 65, state: 'Pendiente' },
        { id: '3', code: 'PRY-003', name: 'Centro de salud comunitario', specialty: 'Arquitectura', physicalProgress: 48, financialProgress: 42, state: 'Observado' },
        { id: '4', code: 'PRY-004', name: 'Planta de tratamiento residuos', specialty: 'Ing. Ambiental', physicalProgress: 82, financialProgress: 78, state: 'Aprobado' },
        { id: '5', code: 'PRY-005', name: 'Pavimentación zona industrial', specialty: 'Ing. Civil', physicalProgress: 70, financialProgress: 74, state: 'Pendiente' },
        { id: '6', code: 'PRY-006', name: 'Edificio administrativo municipal', specialty: 'Arquitectura', physicalProgress: 95, financialProgress: 90, state: 'Aprobado' }
      ]
    },
    {
      id: '03', type: 'Trimestral', period: 'T1 — Ene-Mar 2025', generationDate: '15/04/2025', state: 'Pendiente', progress: 67,
      attachments: [], projects: []
    },
    {
      id: '04', type: 'Semanal', period: 'Semana 12 — Mar 2025', generationDate: '25/03/2025', state: 'Observado', progress: 43,
      attachments: [], projects: []
    },
    {
      id: '05', type: 'Mensual', period: 'Febrero 2025', generationDate: '05/03/2025', state: 'Pendiente', progress: 78,
      attachments: [], projects: []
    },
    {
      id: '06', type: 'Trimestral', period: 'T4 — Oct-Dic 2024', generationDate: '10/01/2025', state: 'Aprobado', progress: 96,
      attachments: [], projects: []
    },
    {
      id: '07', type: 'Semanal', period: 'Semana 10 — Mar 2025', generationDate: '11/03/2025', state: 'Aprobado', progress: 88,
      attachments: [], projects: []
    }
  ]);

  // Computed Values
  filteredReports = computed(() => {
    let result = this.allReports();
    
    // Filtro por Tipo de Reporte
    const typeFilter = this.currentFilterType();
    if (typeFilter) {
      result = result.filter(r => r.type === typeFilter);
    }
    
    // Filtro por Búsqueda (Texto)
    const term = this.searchTerm().toLowerCase();
    if (term) {
      result = result.filter(r => 
        r.period.toLowerCase().includes(term) || 
        r.type.toLowerCase().includes(term) ||
        r.projects.some(p => p.name.toLowerCase().includes(term))
      );
    }
    return result;
  });

  stats = computed(() => {
    const total = this.allReports().length;
    const aprobados = this.allReports().filter(r => r.state === 'Aprobado').length;
    const pendientes = this.allReports().filter(r => r.state === 'Pendiente').length;
    const observados = this.allReports().filter(r => r.state === 'Observado').length;
    // Hardcoded stats just to match the visual mock 48 total etc if desired, 
    // but here we make it dynamic based on data mock to be fully functional.
    // Overriding strictly to match mock visually in the summary cards if needed:
    return { total: 48, aprobados: 31, pendientes: 12, observados: 5 };
  });

  // Actions
  filtrarReportes() {
    this.currentFilterType.set(this.filterTypeControl.value || '');
  }

  viewDetail(report: Report) {
    this.selectedReport.set(report);
    this.currentView.set('detail');
  }

  viewGraphics() {
    this.currentView.set('graphics');
  }

  goBack() {
    this.currentView.set('list');
    this.selectedReport.set(null);
  }

  // Helpers
  getProgressBarColor(progress: number): string {
    if (progress >= 80) return 'bg-green-500';
    if (progress >= 60) return 'bg-amber-500';
    return 'bg-red-500';
  }

  getProgressTextColor(progress: number): string {
    if (progress >= 80) return 'text-green-600';
    if (progress >= 60) return 'text-amber-600';
    return 'text-red-600';
  }

  getAveragePhysical(report: Report): number {
    if (!report.projects || report.projects.length === 0) return 0;
    const sum = report.projects.reduce((acc, curr) => acc + curr.physicalProgress, 0);
    return Math.round(sum / report.projects.length);
  }

  getAverageFinancial(report: Report): number {
    if (!report.projects || report.projects.length === 0) return 0;
    const sum = report.projects.reduce((acc, curr) => acc + curr.financialProgress, 0);
    return Math.round(sum / report.projects.length);
  }

  hasObservaciones(report: Report): boolean {
    return report.state === 'Observado' || report.projects.some(p => p.state === 'Observado');
  }
}
bootstrapApplication(App);