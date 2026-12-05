<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

/** Projet de portfolio (proposé par le parcours ou personnel). */
#[ORM\Entity]
class Project implements OwnedInterface
{
    public const STATUSES = ['todo', 'doing', 'done'];

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 10, enumType: Track::class)]
    private Track $track;

    #[ORM\Column(length: 120)]
    private string $title;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    private ?string $description = null;

    #[ORM\Column(length: 255, nullable: true)]
    private ?string $repoUrl = null;

    #[ORM\Column(length: 10)]
    private string $status = 'todo';

    /** Identifiant du projet proposé par le parcours, s'il en vient. */
    #[ORM\Column(length: 80, nullable: true)]
    private ?string $curriculumKey = null;

    #[ORM\Column]
    private \DateTimeImmutable $updatedAt;

    public function __construct(
        #[ORM\ManyToOne]
        #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
        private User $owner,
    ) {
    }

    public function getOwner(): User
    {
        return $this->owner;
    }

    public function update(Track $track, string $title, ?string $description, ?string $repoUrl, string $status, ?string $curriculumKey): static
    {
        $this->track = $track;
        $this->title = trim($title);
        $this->description = $description ?: null;
        $this->repoUrl = $repoUrl ?: null;
        $this->status = $status;
        $this->curriculumKey = $curriculumKey ?: null;
        $this->updatedAt = new \DateTimeImmutable();

        return $this;
    }

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'track' => $this->track->value,
            'title' => $this->title,
            'description' => $this->description,
            'repoUrl' => $this->repoUrl,
            'status' => $this->status,
            'curriculumKey' => $this->curriculumKey,
            'updatedAt' => $this->updatedAt->format(\DATE_ATOM),
        ];
    }
}
