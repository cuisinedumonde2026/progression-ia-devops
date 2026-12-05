<?php

namespace App\Entity;

use App\Repository\UserRepository;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\UserInterface;

#[ORM\Entity(repositoryClass: UserRepository::class)]
#[ORM\Table(name: '`user`')]
#[ORM\UniqueConstraint(name: 'uniq_user_email', fields: ['email'])]
class User implements UserInterface, PasswordAuthenticatedUserInterface, OwnedInterface
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column]
    private ?string $password = null;

    #[ORM\Column(length: 80, nullable: true)]
    private ?string $displayName = null;

    /** Objectif d'heures d'étude par semaine, partagé entre les deux parcours. */
    #[ORM\Column(type: 'smallint')]
    private int $weeklyGoalHours = 15;

    #[ORM\Column]
    private \DateTimeImmutable $createdAt;

    public function __construct(
        #[ORM\Column(length: 180)]
        private string $email,
    ) {
        $this->email = mb_strtolower(trim($email));
        $this->createdAt = new \DateTimeImmutable();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getEmail(): string
    {
        return $this->email;
    }

    public function getUserIdentifier(): string
    {
        return $this->email;
    }

    /** @return list<string> */
    public function getRoles(): array
    {
        return ['ROLE_USER'];
    }

    public function getOwner(): User
    {
        return $this;
    }

    public function getPassword(): ?string
    {
        return $this->password;
    }

    public function setPassword(string $password): static
    {
        $this->password = $password;

        return $this;
    }

    public function updateProfile(?string $displayName, int $weeklyGoalHours): static
    {
        $this->displayName = null === $displayName || '' === trim($displayName) ? null : trim($displayName);
        $this->weeklyGoalHours = $weeklyGoalHours;

        return $this;
    }

    /** @return array{id: ?int, email: string, displayName: ?string, weeklyGoalHours: int, createdAt: string} */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'email' => $this->email,
            'displayName' => $this->displayName,
            'weeklyGoalHours' => $this->weeklyGoalHours,
            'createdAt' => $this->createdAt->format(\DATE_ATOM),
        ];
    }
}
