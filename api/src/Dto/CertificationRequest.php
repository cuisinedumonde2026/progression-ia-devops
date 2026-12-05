<?php

namespace App\Dto;

use App\Entity\Certification;
use Symfony\Component\Validator\Constraints as Assert;

final readonly class CertificationRequest
{
    public function __construct(
        #[Assert\NotBlank]
        #[Assert\Regex('/^[a-z0-9-]{1,40}$/')]
        public string $code = '',

        #[Assert\Choice(choices: Certification::STATUSES)]
        public string $status = 'planned',

        #[Assert\Date]
        public ?string $targetDate = null,

        #[Assert\Length(max: 2000)]
        public ?string $notes = null,
    ) {
    }
}
