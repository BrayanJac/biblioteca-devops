import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PersonaService } from './persona.service.js';
import { Persona } from './entities/persona.entity.js';
import { CreatePersonaDto } from './dto/create-persona.dto.js';

const persona: Persona = {
  id_persona: '6d1f7a5c-0f7e-4b3e-9d3a-2f2c1b0a9e8d',
  nombres: 'Ana',
  apellidos: 'Perez',
  identificacion: '1720856433',
  correo: 'ana.prueba@example.com',
  telefono: '0991234567',
  estado: true,
};

describe('PersonaService', () => {
  let service: PersonaService;

  let repository: {
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    // Arrange comun: repositorio aislado con mocks, sin PostgreSQL
    repository = {
      create: vi.fn(),
      save: vi.fn(),
      find: vi.fn(),
      findOne: vi.fn(),
      remove: vi.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PersonaService,
        { provide: getRepositoryToken(Persona), useValue: repository },
      ],
    }).compile();

    service = module.get<PersonaService>(PersonaService);
  });

  it('C01 create y guarda la persona', async () => {
    // Arrange
    repository.create.mockReturnValue(persona);
    repository.save.mockResolvedValue(persona);

    // Act
    const resultado = await service.create(persona);

    // Assert
    expect(repository.create).toHaveBeenCalledWith(persona);
    expect(repository.save).toHaveBeenCalledWith(persona);
    expect(resultado).toEqual(persona);
  });

  it('C02 create propaga el error del repositorio', async () => {
    // Arrange
    const errorBd = new Error('duplicate key value violates unique constraint');
    repository.create.mockReturnValue(persona);
    repository.save.mockRejectedValue(errorBd);

    // Act
    const ejecucion = service.create(persona);

    // Assert
    await expect(ejecucion).rejects.toThrow(
      'duplicate key value violates unique constraint',
    );
    expect(repository.save).toHaveBeenCalledTimes(1);
  });

  it('C03 findAll devuelve las personas ordenadas por apellidos y nombres', async () => {
    // Arrange
    repository.find.mockResolvedValue([persona]);

    // Act
    const resultado = await service.findAll();

    // Assert
    expect(repository.find).toHaveBeenCalledWith({
      order: { apellidos: 'ASC', nombres: 'ASC' },
    });
    expect(resultado).toEqual([persona]);
  });

  it('C04 findAll devuelve un arreglo vacio cuando no hay registros', async () => {
    // Arrange
    repository.find.mockResolvedValue([]);

    // Act
    const resultado = await service.findAll();

    // Assert
    expect(resultado).toEqual([]);
    expect(resultado).toHaveLength(0);
  });

  it('C05 findOne devuelve la persona existente por UUID', async () => {
    // Arrange
    repository.findOne.mockResolvedValue(persona);

    // Act
    const resultado = await service.findOne(persona.id_persona);

    // Assert
    expect(repository.findOne).toHaveBeenCalledWith({
      where: { id_persona: persona.id_persona },
    });
    expect(resultado).toEqual(persona);
  });

  it('C06 rechazo de id que no existe', async () => {
    // Arrange
    const idInexistente = '00000000-0000-0000-0000-000000000000';
    repository.findOne.mockResolvedValue(null);

    // Act
    const ejecucion = service.findOne(idInexistente);

    // Assert
    await expect(ejecucion).rejects.toBeInstanceOf(NotFoundException);
    await expect(ejecucion).rejects.toThrow(
      `Persona con id ${idInexistente} no encontrada`,
    );
  });

    it('C07 update aplica solo los campos enviados y conserva el resto', async () => {
    // Arrange
    const encontrada = new Persona();
    Object.assign(encontrada, persona);
    repository.findOne.mockResolvedValue(encontrada);
    repository.save.mockImplementation((valor: Persona) =>
      Promise.resolve(valor),
    );

    // Act
    const resultado = await service.update(persona.id_persona, {
      telefono: '0989898980',
    });

    // Assert
    expect(repository.findOne).toHaveBeenCalledWith({
      where: { id_persona: persona.id_persona },
    });
    expect(resultado.telefono).toBe('0989898980');
    expect(resultado.nombres).toBe('Ana');
    expect(resultado.correo).toBe('ana.prueba@example.com');
    expect(repository.save).toHaveBeenCalledWith(encontrada);
  });

  it('C08 update lanza NotFoundException y no guarda cuando la persona no existe', async () => {
    // Arrange
    repository.findOne.mockResolvedValue(null);

    // Act
    const ejecucion = service.update('00000000-0000-0000-0000-000000000000', {
      telefono: '0989898980',
    });

    // Assert
    await expect(ejecucion).rejects.toBeInstanceOf(NotFoundException);
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('C09 remove elimina la persona y confirma el UUID eliminado', async () => {
    // Arrange
    repository.findOne.mockResolvedValue(persona);
    repository.remove.mockResolvedValue(persona);

    // Act
    const resultado = await service.remove(persona.id_persona);

    // Assert
    expect(repository.remove).toHaveBeenCalledWith(persona);
    expect(resultado).toEqual({ eliminada: persona.id_persona });
  });

  it('C10 remove lanza NotFoundException y no elimina cuando la persona no existe', async () => {
    // Arrange
    repository.findOne.mockResolvedValue(null);

    // Act
    const ejecucion = service.remove('00000000-0000-0000-0000-000000000000');

    // Assert
    await expect(ejecucion).rejects.toBeInstanceOf(NotFoundException);
    expect(repository.remove).not.toHaveBeenCalled();
  });

});
