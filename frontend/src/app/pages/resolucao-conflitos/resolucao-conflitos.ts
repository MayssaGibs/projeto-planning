import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminSidebar } from '../../components/admin-sidebar/admin-sidebar';
import { ReservaService } from '../../services/reserva';

interface ConflitoExemplo {
  id: number;
  sala: string;
  data: string;
  horario: string;
  professorOriginal: { nome: string; turma: string; idReserva: string };
  professorConflitante: { nome: string; turma: string; idReserva: string };
}

@Component({
  selector: 'app-resolucao-conflitos',
  standalone: true,
  imports: [CommonModule, AdminSidebar],
  templateUrl: './resolucao-conflitos.html',
  styleUrl: './resolucao-conflitos.css'
})
export class ResolucaoConflitos {

  private reservaService = inject(ReservaService);

  conflitos: ConflitoExemplo[] = [
    {
      id: 1,
      sala: 'LAB - A - 01',
      data: '2026-08-12',
      horario: '07:30 - 11:30',
      professorOriginal: { nome: 'Jaqueliny Silva', turma: 'INFORMÁTICA 01', idReserva: 'exemplo-1' },
      professorConflitante: { nome: 'Maria Oliveira', turma: 'INFORMÁTICA 02', idReserva: 'exemplo-2' }
    },
    {
      id: 2,
      sala: 'SALA 113',
      data: '2026-08-13',
      horario: '13:00 - 15:00',
      professorOriginal: { nome: 'Pedro Santos', turma: 'ADMINISTRAÇÃO 01', idReserva: 'exemplo-3' },
      professorConflitante: { nome: 'Ana Costa', turma: 'INFORMÁTICA 03', idReserva: 'exemplo-4' }
    },
    {
      id: 3,
      sala: 'LAB - B - 02',
      data: '2026-08-14',
      horario: '10:00 - 12:00',
      professorOriginal: { nome: 'Carlos Mendes', turma: 'INFORMÁTICA 02', idReserva: 'exemplo-5' },
      professorConflitante: { nome: 'Fernanda Lima', turma: 'ADMINISTRAÇÃO 02', idReserva: 'exemplo-6' }
    }
  ];

  aprovarOriginal(conflito: ConflitoExemplo): void {
    alert(`✅ Reserva de ${conflito.professorOriginal.nome} APROVADA!\n\nA reserva de ${conflito.professorConflitante.nome} foi recusada automaticamente.`);
    this.conflitos = this.conflitos.filter(c => c.id !== conflito.id);
  }

  aprovarConflitante(conflito: ConflitoExemplo): void {
    alert(`✅ Reserva de ${conflito.professorConflitante.nome} APROVADA!\n\nA reserva de ${conflito.professorOriginal.nome} foi recusada automaticamente.`);
    this.conflitos = this.conflitos.filter(c => c.id !== conflito.id);
  }

  recusarEEnviarSugestao(conflito: ConflitoExemplo): void {
    const todasAsSalas = conflito.sala.includes('LAB') 
      ? this.reservaService.getLaboratorios() 
      : this.reservaService.getSalas();

    const reservasReais = this.reservaService.listarReservas();

    const sugestoes = todasAsSalas.filter(sala => {
      const ocupada = reservasReais.some(r => 
        r.local === sala && 
        r.data === conflito.data && 
        r.horario === conflito.horario &&
        r.status !== 'Recusada'
      );
      return !ocupada;
    });

    if (sugestoes.length === 0) {
      alert('Não há salas disponíveis neste horário. A reserva foi recusada, mas sem sugestões.');
      this.conflitos = this.conflitos.filter(c => c.id !== conflito.id);
      return;
    }

    this.reservaService.salvarSugestao(conflito.professorConflitante.idReserva, sugestoes);
    this.reservaService.alterarStatus(conflito.professorConflitante.idReserva, 'Recusada');

    alert(`✅ Reserva de ${conflito.professorConflitante.nome} recusada.\n\nAs salas sugeridas (${sugestoes.join(', ')}) foram enviadas para a Agenda dele.`);
    
    this.conflitos = this.conflitos.filter(c => c.id !== conflito.id);
  }
}