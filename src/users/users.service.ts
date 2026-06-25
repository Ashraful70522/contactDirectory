import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  private hasEducationData(dto: CreateUserDto | UpdateUserDto) {
    return Boolean(
      dto.degree || dto.passingYear || dto.institute || dto.result,
    );
  }

  private educationData(dto: CreateUserDto | UpdateUserDto) {
    return {
      degree: dto.degree,
      passingYear: dto.passingYear,
      institute: dto.institute,
      result: dto.result,
    };
  }

  private auditDetails(dto: CreateUserDto | UpdateUserDto) {
    return Object.fromEntries(
      Object.entries(dto).filter(([, value]) => value !== undefined),
    );
  }

  private normalizeValue(value: unknown) {
    if (value instanceof Date) {
      return value.toISOString().split('T')[0];
    }

    if (typeof value === 'number') {
      return value.toString();
    }

    return value ?? '';
  }

  private changedAuditDetails(
  existing: Awaited<ReturnType<UsersService['findOne']>>,
  dto: UpdateUserDto,
) {
  if (!existing) return this.auditDetails(dto);

  const currentValues = {
    name: existing.name,
    phone: existing.phone,
    age: existing.userInfo?.age,
    dob: existing.userInfo?.dob,
    nationality: existing.userInfo?.nationality,
    bloodGroup: existing.userInfo?.bloodGroup,
    address: existing.userInfo?.address,
    maritalStatus: existing.userInfo?.maritalStatus,
    hobby: existing.userInfo?.hobby,
    degree: existing.educations?.[0]?.degree,
    passingYear: existing.educations?.[0]?.passingYear,
    institute: existing.educations?.[0]?.institute,
    result: existing.educations?.[0]?.result,
  };

  const changes: Record<string, string> = {};

  Object.entries(dto).forEach(([field, value]) => {
    if (value === undefined) return;

    const oldValue = currentValues[field];

    if (
      this.normalizeValue(oldValue) !==
      this.normalizeValue(value)
    ) {
      changes[field] =
        `${oldValue ?? ''} -> ${value ?? ''}`;
    }
  });

  return changes;
}

  private isEducationOnlyUpdate(details: Record<string, unknown>) {
    const educationFields = ['degree', 'passingYear', 'institute', 'result'];
    const changedFields = Object.keys(details);

    return (
      changedFields.length > 0 &&
      changedFields.every((field) => educationFields.includes(field))
    );
  }

  async create(dto: CreateUserDto) {
    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        phone: dto.phone,

        userInfo: {
          create: {
            age: dto.age,
            dob: dto.dob ? new Date(dto.dob) : undefined,
            nationality: dto.nationality,
            bloodGroup: dto.bloodGroup,
            address: dto.address,
            maritalStatus: dto.maritalStatus,
            hobby: dto.hobby,
          },
        },

        ...(this.hasEducationData(dto) && {
          educations: {
            create: {
              ...this.educationData(dto),
            },
          },
        }),
      },

      include: {
        userInfo: true,
        educations: true,
      },
    });

    await this.createAudit(user.id, user.name, 'create', 'User created');

    return user;
  }

  async findAll() {
    return this.prisma.user.findMany({
      orderBy: { id: 'desc' },
      include: { userInfo: true, educations: true, auditLogs: true },
    });
  }

  async findOne(id: number) {
    return this.prisma.user.findUnique({
      where: { id },
      include: { userInfo: true, educations: true, auditLogs: true },
    });
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const existing = await this.findOne(id);

    const updated = await this.prisma.$transaction(async (prisma) => {
      await prisma.user.update({
        where: { id },

        data: {
          name: updateUserDto.name,
          phone: updateUserDto.phone,

          userInfo: {
            upsert: {
              update: {
                age: updateUserDto.age,
                dob: updateUserDto.dob
                  ? new Date(updateUserDto.dob)
                  : undefined,
                nationality: updateUserDto.nationality,
                bloodGroup: updateUserDto.bloodGroup,
                address: updateUserDto.address,
                maritalStatus: updateUserDto.maritalStatus,
                hobby: updateUserDto.hobby,
              },

              create: {
                age: updateUserDto.age,
                dob: updateUserDto.dob
                  ? new Date(updateUserDto.dob)
                  : undefined,
                nationality: updateUserDto.nationality,
                bloodGroup: updateUserDto.bloodGroup,
                address: updateUserDto.address,
                maritalStatus: updateUserDto.maritalStatus,
                hobby: updateUserDto.hobby,
              },
            },
          },
        },

        include: {
          userInfo: true,
          educations: true,
          auditLogs: true,
        },
      });

      if (this.hasEducationData(updateUserDto)) {
        await prisma.education.deleteMany({ where: { userId: id } });
        await prisma.education.create({
          data: {
            ...this.educationData(updateUserDto),
            userId: id,
          },
        });
      }

      return prisma.user.findUnique({
        where: { id },
        include: {
          userInfo: true,
          educations: true,
          auditLogs: true,
        },
      });
    });

    const auditDetails = this.changedAuditDetails(existing, updateUserDto);

    if (Object.keys(auditDetails).length > 0) {
      await this.createAudit(
        id,
        updated?.name || updateUserDto.name || 'Unknown user',
        this.isEducationOnlyUpdate(auditDetails)
          ? 'update education'
          : 'update',
        auditDetails,
      );
    }

    return this.findOne(id);
  }

  async remove(id: number) {
    await this.prisma.user.delete({ where: { id } });
    return { deleted: true };
  }

  private async createAudit(
    userId: number,
    userName: string,
    action: string,
    details: any,
  ) {
    try {
      let detailsStr = JSON.stringify(details);
      if (detailsStr.length > 190) {
        detailsStr = detailsStr.substring(0, 190);
      }
      await this.prisma.auditLog.create({
        data: {
          userId,
          userName,
          action,
          details: detailsStr,
        },
      });
    } catch (error) {
      console.error('AUDIT ERROR');
      console.error(error);
    }
  }
}
